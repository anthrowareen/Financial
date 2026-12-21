// A layered river scene. Shared silhouettes keep the artwork sharp at any size.
export function Landscape() {
  return (
    <svg
      className="landscape"
      aria-hidden="true"
      viewBox="0 0 760 565"
      preserveAspectRatio="xMidYMax slice"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#e0f4eb" />
          <stop offset=".46" stopColor="#fcf6cf" />
          <stop offset="1" stopColor="#ffdf98" />
        </linearGradient>
        <linearGradient id="river" x2="0" y2="1">
          <stop stopColor="#bce9ce" />
          <stop offset="1" stopColor="#4eb9a5" />
        </linearGradient>
        <linearGradient id="sun" x2="0" y2="1">
          <stop stopColor="#ffcf69" />
          <stop offset="1" stopColor="#ffad55" />
        </linearGradient>
        <path
          id="bird"
          d="M0 0q10 -2 17 8Q21 -5 34 -7Q22 -1 18 14Q10 3 0 0"
          fill="#146657"
        />
        <path
          id="cloud"
          d="M0 0q4 -8 27 -7q-1 -9 13 -9c8 -30 48 -34 57 0q13 -4 17 8q30 1 33 8"
          fill="#fffef0"
        />
        <g id="tower" fill="currentColor">
          <path d="M-38 0v-25h5v-23h-5l9 -14v-8h-4l10 -15v-7h-4l9 -15v-6h-3l9 -16v-6l8 -12l4 -22l4 22l8 12v6l9 16h-3v6l9 15h-4v7l10 15h-4v8l9 14h-5v23h5v25Z" />
          {[-1, 1].map((i) => (
            <g key={i} transform={"scale(" + i + " 1)"}>
              <path d="M14 -40l4 -34 3 12 6 -29 5 22v17l7 -18 4 22 -8 19M8 -91l10 -33 4 26M0 -119l8 -30 2 21" />
              <path
                fill="#052f36"
                opacity=".38"
                d="M5 -25v-16l8 -14v30M18 -24v-17l7 -11v28M1 -62l10 -21 -2 21M3 -95l4 -16v16"
              />
            </g>
          ))}
        </g>
        <g id="temple" fill="currentColor">
          <use href="#tower" transform="translate(-67 0) scale(.67)" />
          <use href="#tower" transform="translate(67 0) scale(.67)" />
          <use href="#tower" transform="translate(-126 0) scale(.45)" />
          <use href="#tower" transform="translate(126 0) scale(.45)" />
          <use href="#tower" />
          <path d="M-185 3v-19h-5l11 -15h355l12 15h-6V3M-193 3h385v8h-385" />
          {Array.from({ length: 29 }, (_, i) => (
            <rect
              key={i}
              x={i * 12 - 171}
              y="-16"
              width="6"
              height="17"
              fill="#104f4d"
            />
          ))}
          <path d="M-25 4v-23L0 -55l25 36V4Z" />
          <path d="M-9 6v-23L0 -31l9 14V6Z" fill="#124b48" />
        </g>
        <path
          id="frond"
          d="M0 0q18 -38 63 -5l-19 -3 5 5 -16 -7 6 8 -14 -8 5 8 -10 -6 3 5 -9 -3Z"
        />
        <g id="palm" fill="currentColor">
          <path d="M-5 2Q7 -75 0 -136Q12 -82 5 2Z" />
          <g transform="translate(0 -130)">
            {[-55, -14, 21, 57, 92, 155, 190, 220].map((i) => (
              <use key={i} href="#frond" transform={"rotate(" + i + ")"} />
            ))}
          </g>
        </g>
        <g id="grove" fill="currentColor">
          {Array.from({ length: 46 }, (_, i) => (
            <circle
              key={i}
              cx={i * 18 - 20}
              cy={-((i * 31) % 23)}
              r={15 + ((i * 37) % 19)}
            />
          ))}
        </g>
        <g id="leaves" fill="currentColor">
          {[-68, -42, -18, 12, 37, 68].map((a, i) => (
            <path
              key={a}
              d="M0 0Q-50 -50 0 -139Q40 -60 0 0"
              transform={
                "rotate(" + a + ") scale(" + (1 - (i % 2) * 0.27) + ")"
              }
            />
          ))}
        </g>
      </defs>
      <path fill="url(#sky)" d="M0 0h760v565H0z" />
      <circle cx="515" cy="204" r="100" fill="#fff3b2" opacity=".6" />
      <circle cx="515" cy="204" r="78" fill="url(#sun)" />
      <use href="#cloud" transform="translate(46 128) scale(1.2)" />
      <use href="#cloud" transform="translate(162 157) scale(.6)" />
      <use href="#cloud" transform="translate(570 104) scale(.98)" />
      <use href="#cloud" transform="translate(438 187) scale(.45)" />
      <use href="#bird" transform="translate(332 77) scale(.83)" />
      <use href="#bird" transform="translate(383 64) scale(.57)" />
      <use href="#bird" transform="translate(399 98) scale(.39)" />
      <path
        d="M0 194Q90 158 167 230T329 241Q352 229 413 242T538 228Q640 156 760 189V350H0"
        fill="#a6d9b7"
      />
      <path
        d="M0 223Q77 200 150 253T355 272Q425 235 489 260Q550 274 642 227L760 200V349H0"
        fill="#6bbfa2"
      />
      <use href="#grove" y="325" color="#4ba690" />
      <use href="#temple" x="365" y="329" color="#208976" />
      <use
        href="#palm"
        transform="translate(202 327) scale(.56)"
        color="#258d76"
      />
      <use
        href="#palm"
        transform="translate(548 321) scale(-.7 .7)"
        color="#208976"
      />
      <use
        href="#palm"
        transform="translate(584 314) scale(.45)"
        color="#248a74"
      />
      <use href="#grove" x="-594" y="322" color="#157e6a" />
      <use href="#grove" x="522" y="333" color="#157e6a" />
      <path d="M0 332H760V565H0Z" fill="url(#river)" />
      <use
        href="#temple"
        transform="translate(365 342) scale(1 -.64)"
        color="#3cb897"
        opacity=".28"
      />
      <path d="M0 330H760V339L380 335L0 342Z" fill="#1a8677" />
      <path
        d="M411 337h209l-86 8 70 5 -114 4 57 5 -82 3 96 7 -49 4 21 6 -44 9 36 4 -16 6 11 6 -49 4 41 8 -10 8 -23 8 16 4 -15 8"
        fill="#fff3b1"
        opacity=".88"
      />
      {Array.from({ length: 36 }, (_, i) => (
        <rect
          key={i}
          x={(i * 149) % 740}
          y={342 + ((i * 41) % 180)}
          width={14 + ((i * 13) % 96)}
          height={(i % 3) + 1}
          rx="2"
          fill="#e4ffdf"
          opacity=".72"
        />
      ))}
      <path
        d="M0 365Q43 369 163 383T307 402Q181 402 110 420L0 440"
        fill="#348e79"
      />
      <path
        d="M760 373L600 395Q545 406 489 402Q574 416 595 430L760 457"
        fill="#348e79"
      />
      <g fill="#105549" transform="translate(367 440)">
        <path d="M-68 -14q42 13 121 0l17 -11q-4 16 -23 21l-91 1q-15 0 -24 -11" />
        <circle cx="-15" cy="-36" r="5" />
        <path d="M-27 -38l12 -8 12 8M-24 -10q-1 -29 13 -22l8 13 12 -1v3h-14l-6 -4 4 10" />
        <path d="M12 -33l-9 36 -4 5 1 -9 11 -32" />
      </g>
      <path d="M286 448q91 -6 151 0l-110 4 76 5h-82" fill="#268e7d" />
      <use
        href="#palm"
        transform="translate(705 455) rotate(-14) scale(1.7)"
        color="#096656"
      />
      <use
        href="#palm"
        transform="translate(742 455) rotate(-2) scale(1.14)"
        color="#0a7362"
      />
      <use
        href="#palm"
        transform="translate(44 434) rotate(10) scale(-1.33 1.33)"
        color="#116e59"
      />
      <use
        href="#palm"
        transform="translate(118 428) rotate(12) scale(.71)"
        color="#17755b"
      />
      <path
        d="M0 369Q80 394 204 435L122 442Q99 450 200 470L0 505M760 382L548 453L677 463L516 522L760 530"
        fill="#0b7561"
      />
      <use
        href="#leaves"
        transform="translate(39 492) rotate(12) scale(1.28)"
        color="#0c6354"
      />
      <use
        href="#leaves"
        transform="translate(162 554) rotate(22) scale(.72)"
        color="#118367"
      />
      <use
        href="#leaves"
        transform="translate(692 493) rotate(-18) scale(.87)"
        color="#0d654e"
      />
      <path
        d="M0 445Q84 439 206 519Q311 571 480 520Q675 461 760 449V565H0"
        fill="#075347"
      />
      <use
        href="#leaves"
        transform="translate(632 568) scale(.69)"
        color="#179373"
      />
      <use
        href="#leaves"
        transform="translate(753 606) rotate(-8) scale(1.5)"
        color="#06493f"
      />
      <use
        href="#leaves"
        transform="translate(72 605) scale(1.15)"
        color="#168064"
      />
      <use
        href="#leaves"
        transform="translate(200 615) scale(.7)"
        color="#063f39"
      />
    </svg>
  );
}
