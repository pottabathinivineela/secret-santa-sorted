/**
 * Storage interface used by every route: get / put / del / query.
 * memoryStore() is for automated tests only. dynamoStore() is the real Amazon DynamoDB implementation
 * (single table, keys PK + SK). The AWS SDK is loaded lazily, so tests run without it installed.
 */
const exists = () => Object.assign(new Error('Item already exists'), { code: 'EXISTS' });

export function memoryStore() {
  const m = new Map();
  const k = (pk, sk) => `${pk}\u0000${sk}`;
  return {
    async get(pk, sk) { const v = m.get(k(pk, sk)); return v ? structuredClone(v) : null; },
    async put(item, { ifNotExists = false } = {}) {
      if (ifNotExists && m.has(k(item.PK, item.SK))) throw exists();
      m.set(k(item.PK, item.SK), structuredClone(item));
    },
    async del(pk, sk) { m.delete(k(pk, sk)); },
    async query(pk, prefix = '') {
      return [...m.values()].filter((i) => i.PK === pk && i.SK.startsWith(prefix)).sort((a, b) => (a.SK < b.SK ? -1 : 1)).map((i) => structuredClone(i));
    },
  };
}

export function dynamoStore(tableName = process.env.TABLE_NAME) {
  let ctx;
  const load = async () => {
    if (!tableName) throw new Error('TABLE_NAME is not configured.');
    if (!ctx) {
      const { DynamoDBClient } = await import('@aws-sdk/client-dynamodb');
      const lib = await import('@aws-sdk/lib-dynamodb');
      ctx = { lib, client: lib.DynamoDBDocumentClient.from(new DynamoDBClient({}), { marshallOptions: { removeUndefinedValues: true } }) };
    }
    return ctx;
  };
  return {
    async get(PK, SK) {
      const { lib, client } = await load();
      return (await client.send(new lib.GetCommand({ TableName: tableName, Key: { PK, SK } }))).Item || null;
    },
    async put(item, { ifNotExists = false } = {}) {
      const { lib, client } = await load();
      try {
        await client.send(new lib.PutCommand({ TableName: tableName, Item: item, ...(ifNotExists ? { ConditionExpression: 'attribute_not_exists(PK)' } : {}) }));
      } catch (e) { if (e.name === 'ConditionalCheckFailedException') throw exists(); throw e; }
    },
    async del(PK, SK) {
      const { lib, client } = await load();
      await client.send(new lib.DeleteCommand({ TableName: tableName, Key: { PK, SK } }));
    },
    async query(PK, prefix = '') {
      const { lib, client } = await load();
      const items = []; let key;
      do {
        const r = await client.send(new lib.QueryCommand({
          TableName: tableName, ExclusiveStartKey: key,
          KeyConditionExpression: prefix ? 'PK = :pk AND begins_with(SK, :p)' : 'PK = :pk',
          ExpressionAttributeValues: prefix ? { ':pk': PK, ':p': prefix } : { ':pk': PK },
        }));
        items.push(...(r.Items || [])); key = r.LastEvaluatedKey;
      } while (key);
      return items;
    },
  };
}
