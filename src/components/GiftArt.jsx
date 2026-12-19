/** Hero illustration: a wrapped gift under a sealed name card. Pure SVG, no external assets. */
export default function GiftArt() {
  return (
    <div className="gift-art" aria-hidden="true">
      <svg viewBox="0 0 420 420" role="img">
        <circle cx="210" cy="210" r="190" fill="#0B2923" />
        <g fill="#FFF9F0" opacity=".55">
          {[[70,90],[340,70],[360,200],[60,230],[120,320],[300,330],[250,60],[150,50]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i%3===0?3.5:2.2}/>)}
        </g>
        <ellipse cx="210" cy="340" rx="120" ry="14" fill="#000" opacity=".25" />
        <rect x="100" y="210" width="220" height="130" rx="10" fill="#9D3547" />
        <rect x="190" y="210" width="40" height="130" fill="#D6B36A" />
        <rect x="88" y="172" width="244" height="50" rx="10" fill="#B34559" />
        <rect x="190" y="172" width="40" height="50" fill="#D6B36A" />
        <path d="M210 172 C170 120 110 130 135 160 C150 178 195 172 210 172Z" fill="#D6B36A" />
        <path d="M210 172 C250 120 310 130 285 160 C270 178 225 172 210 172Z" fill="#E4C98B" />
        <circle cx="210" cy="172" r="12" fill="#C79D4D" />
      </svg>
      <div className="floating-card">
        <span className="seal">?</span>
        <div><strong>Your Secret Santa assignment is ready</strong><small>Tap to reveal. Only you can see it.</small></div>
      </div>
    </div>
  );
}
