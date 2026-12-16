import React from "react";

export interface GorillaSvgProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
}

/**
 * Exact unmodified single-path geometry from Susa Ventures' original mark
 * (viewBox="323 200 145 148").
 */
const SUSA_EXACT_ORIGINAL_PATH =
  "M 429.753906 266.328125 C 428.855469 266.082031 427.898438 265.703125 426.984375 265.105469 C 424.449219 263.449219 424.238281 261.667969 426.820312 262.328125 C 433.730469 264.105469 437.007812 263.703125 439.425781 262.582031 C 439.164062 264.273438 436.5625 267.691406 429.753906 266.328125 M 455.941406 302.035156 C 443.730469 274.730469 459.671875 265.15625 448.441406 255.726562 C 438.746094 247.578125 439.71875 258.84375 439.699219 259.355469 C 428.109375 262.863281 422.019531 256.070312 422.152344 251.027344 C 422.382812 242.734375 432.632812 242.6875 432.140625 245.992188 C 424.570312 247.777344 431.445312 255.507812 433.242188 249.773438 C 434.003906 247.347656 436.480469 247.46875 436.566406 249.582031 C 436.769531 254.667969 443.980469 249.066406 436.816406 245.921875 C 438.257812 245.949219 439.859375 244.746094 440.953125 243.640625 C 444.378906 240.179688 441.378906 239.425781 433.082031 237.859375 C 420.851562 235.542969 416.796875 240.109375 416.550781 243.527344 C 416.34375 246.472656 412.066406 246.964844 412.140625 243.601562 C 413.101562 225.375 444.242188 236.175781 444.855469 235.699219 C 449.410156 232.207031 449.410156 232.207031 434.722656 214.738281 C 424.65625 202.769531 417.464844 203.242188 401.316406 220.488281 L 401.3125 220.484375 C 401.3125 220.484375 401.289062 220.511719 401.257812 220.550781 C 400.519531 221.339844 399.765625 222.160156 398.984375 223.019531 C 395.203125 226.917969 387.640625 233.710938 382.800781 231.457031 C 375.285156 227.726562 362.542969 228.21875 355.3125 244.578125 C 353.199219 249.871094 352.441406 254.976562 352.566406 259.921875 L 352.558594 259.921875 C 352.558594 259.921875 351.46875 274.132812 344.460938 288.613281 C 343.792969 289.855469 343.070312 291.253906 342.28125 292.777344 C 342.28125 292.777344 342.277344 292.777344 342.277344 292.785156 C 341.898438 293.449219 341.578125 294.066406 341.285156 294.660156 C 339.726562 297.597656 337.898438 300.894531 335.648438 304.378906 C 325.023438 320.828125 331.070312 337.1875 339.910156 340.949219 C 341.738281 340.949219 352.679688 340.703125 356.890625 340.921875 C 359.644531 341.074219 360.894531 340.335938 361.871094 337.84375 C 374 306.839844 355.871094 291.484375 357.503906 280.5625 C 362.082031 291.863281 368.347656 302.371094 369.515625 312.460938 C 371.320312 329.3125 368.140625 334.484375 369.269531 338.28125 C 370.007812 340.703125 371.523438 340.976562 374.121094 340.949219 C 375.699219 340.921875 399.898438 340.949219 409.046875 340.949219 C 417.9375 340.953125 425.972656 309.425781 408.695312 291.675781 C 391.238281 273.742188 386.59375 251.375 394.761719 239.234375 C 391.261719 247.257812 392.566406 273.742188 412.179688 289.910156 C 412.226562 289.960938 412.265625 290.007812 412.316406 290.054688 C 420.78125 279.917969 426.964844 282.0625 435.496094 273.917969 C 431.898438 283.570312 417.792969 283.734375 415.75 294.039062 C 425.59375 307.46875 426.089844 323.566406 420.957031 336.710938 C 420.5625 337.71875 420.457031 340.949219 424.167969 340.921875 C 431.765625 340.878906 451.398438 340.949219 451.398438 340.949219 C 456.039062 340.949219 464.90625 322.097656 455.941406 302.035156 Z";

/**
 * Susa Ventures — Articulated Silverback Gorilla SVG
 * Preserves the exact original mark geometry (viewBox="323 200 145 148")
 * segmented into independently rigged <g> layers with overlapping anatomical
 * shoulder/neck caps so zero gap or cut seam ever appears during motion:
 * - #gorilla-torso (with nested #gorilla-head & #gorilla-legs)
 * - #gorilla-arm-swing: Front/right arm rigged at shoulder (436px 282px)
 *   for lifting from resting down (0deg) to overhead (-138deg) to clasp a vine/branch.
 * - #gorilla-arm-punch: Back/left arm rigged at shoulder (356px 272px)
 *   for cocking upward (-72deg) before launching a strike.
 */
export function RiggedGorillaSvg({
  className = "",
  ...props
}: GorillaSvgProps) {
  return (
    <svg
      viewBox="323 200 145 148"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Susa Ventures"
      className={`overflow-visible ${className}`.trim()}
      {...props}
    >
      {/* ===================================================================

         ######### It's actually the leg ##########

          BACK / LEFT ARM (#gorilla-arm-punch)
          Exact outer silhouette (x: 325..362, y: 260..341) with an internal
          rounded deltoid cap (x: 353..366, y: 256..281) hidden inside the torso
          at 0deg so lifting/cocking to -72deg leaves zero empty gap.
          Rigged at shoulder: transformOrigin: "356px 272px"

           ######### It's actually the leg ##########

      =================================================================== */}
      <g
        id="gorilla-arm-punch"
        fill="currentColor"
        fillRule="evenodd"
        style={{ transformOrigin: "356px 272px" }}
      >
        <path
          d={[
            "M 352.558594 259.921875",
            "C 352.558594 259.921875 351.46875 274.132812 344.460938 288.613281",
            "C 343.792969 289.855469 343.070312 291.253906 342.28125 292.777344",
            "C 342.28125 292.777344 342.277344 292.777344 342.277344 292.785156",
            "C 341.898438 293.449219 341.578125 294.066406 341.285156 294.660156",
            "C 339.726562 297.597656 337.898438 300.894531 335.648438 304.378906",
            "C 325.023438 320.828125 331.070312 337.1875 339.910156 340.949219",
            "C 341.738281 340.949219 352.679688 340.703125 356.890625 340.921875",
            "C 359.644531 341.074219 360.894531 340.335938 361.871094 337.84375",
            "C 374 306.839844 355.871094 291.484375 357.503906 280.5625",
            // Rounded internal deltoid cap overlapping inside torso silhouette
            "C 365.5 276.5 366.5 262.5 359.2 257.5",
            "C 355.4 254.9 352.8 257.4 352.558594 259.921875 Z",
          ].join(" ")}
        />
      </g>

      {/* ===================================================================
          CORE BODY (#gorilla-torso)
          Exact head, facial cutouts, arched silverback, chest & seated haunch.
          Includes overlapping shoulder sockets so arm rotations never expose gaps.
          Rigged at core center: transformOrigin: "395px 280px"
      =================================================================== */}
      <g
        id="gorilla-torso"
        fill="currentColor"
        fillRule="evenodd"
        style={{ transformOrigin: "395px 280px" }}
      >
        {/* Head & Exact Facial Cutouts (#gorilla-head) */}
        <g id="gorilla-head" style={{ transformOrigin: "418px 248px" }}>
          <path
            d={[
              // Exact mouth / smile negative-space cutout (evenodd)
              "M 429.753906 266.328125",
              "C 428.855469 266.082031 427.898438 265.703125 426.984375 265.105469",
              "C 424.449219 263.449219 424.238281 261.667969 426.820312 262.328125",
              "C 433.730469 264.105469 437.007812 263.703125 439.425781 262.582031",
              "C 439.164062 264.273438 436.5625 267.691406 429.753906 266.328125 Z",
              // Exact outer head, brow, nostril, eye socket, ear & crown silhouette
              "M 451.823730 272.176758",
              "C 452.878906 265.191406 454.056641 260.441406 448.441406 255.726562",
              "C 438.746094 247.578125 439.71875 258.84375 439.699219 259.355469",
              "C 428.109375 262.863281 422.019531 256.070312 422.152344 251.027344",
              "C 422.382812 242.734375 432.632812 242.6875 432.140625 245.992188",
              "C 424.570312 247.777344 431.445312 255.507812 433.242188 249.773438",
              "C 434.003906 247.347656 436.480469 247.46875 436.566406 249.582031",
              "C 436.769531 254.667969 443.980469 249.066406 436.816406 245.921875",
              "C 438.257812 245.949219 439.859375 244.746094 440.953125 243.640625",
              "C 444.378906 240.179688 441.378906 239.425781 433.082031 237.859375",
              "C 420.851562 235.542969 416.796875 240.109375 416.550781 243.527344",
              "C 416.34375 246.472656 412.066406 246.964844 412.140625 243.601562",
              "C 413.101562 225.375 444.242188 236.175781 444.855469 235.699219",
              "C 449.410156 232.207031 449.410156 232.207031 434.722656 214.738281",
              "C 424.65625 202.769531 417.464844 203.242188 401.316406 220.488281",
              "L 401.3125 220.484375",
              "C 401.3125 220.484375 401.289062 220.511719 401.257812 220.550781",
              "C 400.519531 221.339844 399.765625 222.160156 398.984375 223.019531",
              "C 395.203125 226.917969 387.640625 233.710938 382.800781 231.457031",
              // Rounded neck/shoulder base overlapping into torso when head tilts
              "C 386 245 391 264 412 276",
              "C 428 284 446 280 451.823730 272.176758 Z",
            ].join(" ")}
          />
        </g>

        {/* Arched Silverback, Chest & Seated Haunch */}
        <path
          d={[
            "M 382.800781 231.457031",
            "C 375.285156 227.726562 362.542969 228.21875 355.3125 244.578125",
            "C 353.199219 249.871094 352.441406 254.976562 352.566406 259.921875",
            "L 352.558594 259.921875",
            // Internal back-shoulder socket curve behind #gorilla-arm-punch
            "C 362.5 264.5 363 275 357.503906 280.5625",
            // Lower back & seated haunch silhouette
            "C 362.082031 291.863281 368.347656 302.371094 369.515625 312.460938",
            "C 371.320312 329.3125 368.140625 334.484375 369.269531 338.28125",
            "C 370.007812 340.703125 371.523438 340.976562 374.121094 340.949219",
            "C 375.699219 340.921875 399.898438 340.949219 409.046875 340.949219",
            "C 417.9375 340.953125 425.972656 309.425781 408.695312 291.675781",
            "C 391.238281 273.742188 386.59375 251.375 394.761719 239.234375",
            "C 391.261719 247.257812 392.566406 273.742188 412.179688 289.910156",
            "C 412.226562 289.960938 412.265625 290.007812 412.316406 290.054688",
            "C 420.78125 279.917969 426.964844 282.0625 435.496094 273.917969",
            // Internal front-shoulder socket bridging cleanly to throat boundary
            "C 441.5 276 448.5 275.5 451.823730 272.176758",
            "C 446 254 422 232 398.984375 223.019531",
            "C 395.203125 226.917969 387.640625 233.710938 382.800781 231.457031 Z",
          ].join(" ")}
        />
      </g>

      {/* ===================================================================
          FRONT / RIGHT ARM (#gorilla-arm-swing)
          Exact original arm silhouette (x: 415..461, y: 272..341) with an
          internal rounded deltoid cap (x: 426..452, y: 265..286) hidden inside
          the torso/throat at 0deg so lifting overhead (-138deg) to grab a
          vine or branch leaves zero gap and positions the hand directly on the line.
          Rigged at shoulder: transformOrigin: "436px 282px"
      =================================================================== */}
      <g
        id="gorilla-arm-swing"
        fill="currentColor"
        fillRule="evenodd"
        style={{ transformOrigin: "436px 282px" }}
      >
        <path
          d={[
            "M 451.823730 272.176758",
            // Internal rounded shoulder cap overlapping inside torso/throat at 0deg
            "C 449.5 264.5 437.5 264.5 435.496094 273.917969",
            // Exact original inner forearm, wrist, flat knuckles & outer arm curves
            "C 431.898438 283.570312 417.792969 283.734375 415.75 294.039062",
            "C 425.59375 307.46875 426.089844 323.566406 420.957031 336.710938",
            "C 420.5625 337.71875 420.457031 340.949219 424.167969 340.921875",
            "C 431.765625 340.878906 451.398438 340.949219 451.398438 340.949219",
            "C 456.039062 340.949219 464.90625 322.097656 455.941406 302.035156",
            "C 449.835938 288.382813 450.768555 279.162109 451.823730 272.176758 Z",
          ].join(" ")}
        />
      </g>
    </svg>
  );
}

/**
 * Susa Ventures — Static Original Single-Path Mark
 * Unmodified single-path original SVG (viewBox="323 200 145 148")
 * for the Hero focal emblem and compact Navigation Header.
 */
export function SusaOriginalMark({ className = "", ...props }: GorillaSvgProps) {
  return (
    <svg
      viewBox="323 200 145 148"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Susa Ventures"
      className={className}
      {...props}
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        d={SUSA_EXACT_ORIGINAL_PATH}
      />
    </svg>
  );
}

/**
 * Separate Foreground Screen-Punch Fist (viewBox="0 0 240 240")
 * Bold, sculptural front-facing clenched gorilla fist thrusting straight
 * toward the viewer in matching flat graphic silhouette language
 * (fill="currentColor", fillRule="evenodd" with sharp negative-space curled
 * fingers, thumb lock, and knuckle ridges).
 */
export function GorillaPunchFistSvg({
  className = "",
  ...props
}: GorillaSvgProps) {
  return (
    <svg
      viewBox="0 0 240 240"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Clenched Gorilla Fist Screen Impact"
      className={className}
      {...props}
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        d={[
          // Outer sculptural clenched fist & foreshortened wrist silhouette
          "M 56 38",
          "C 66 32, 82 32, 92 37",
          "C 103 29, 123 29, 134 37",
          "C 145 31, 163 32, 173 40",
          "C 184 37, 198 44, 203 57",
          "C 210 74, 211 98, 205 122",
          "C 201 138, 193 152, 182 162",
          "L 174 206",
          "C 172 215, 164 221, 154 221",
          "L 88 221",
          "C 78 221, 70 215, 68 206",
          "L 61 168",
          "C 44 160, 32 145, 31 127",
          "C 30 112, 36 98, 44 89",
          "C 38 72, 41 49, 56 38 Z",

          // Dorsal knuckle ridge highlight slits (evenodd negative-space cutouts)
          "M 58 55 C 68 50, 81 50, 90 55 C 80 56, 68 56, 58 55 Z",
          "M 98 52 C 109 47, 124 47, 134 52 C 123 53.5, 109 53.5, 98 52 Z",
          "M 141 54 C 151 49, 164 50, 173 55 C 163 56, 151 56, 141 54 Z",

          // Vertical inter-finger cutout grooves separating the 4 curled fingers
          "M 91 64 L 96 64 L 94 126 L 88 126 Z",
          "M 134 63 L 139 63 L 137 132 L 131 132 Z",
          "M 173 67 L 178 68 L 174 128 L 169 128 Z",

          // Horizontal proximal-to-middle phalanx flexion creases
          "M 52 94 C 63 91, 76 91, 86 94 C 76 96.5, 63 96.5, 52 94 Z",
          "M 98 93 C 109 90, 122 90, 132 93 C 122 95.5, 109 95.5, 98 93 Z",
          "M 140 95 C 150 92, 161 92, 170 95 C 161 97.5, 150 97.5, 140 95 Z",
          "M 179 98 C 186 96, 194 97, 199 100 C 193 101.5, 185 101, 179 98 Z",

          // Deep thumb-lock cutout groove wrapping across lower index & middle fingers
          "M 43 121",
          "C 66 116, 104 120, 134 134",
          "C 143 138, 147 146, 144 154",
          "C 140 162, 128 166, 114 164",
          "C 92 161, 71 153, 55 144",
          "L 58 139",
          "C 74 147, 94 154, 114 157",
          "C 125 158.5, 134 155.5, 137 150",
          "C 139 145, 135 140, 128 137",
          "C 101 125, 66 122, 43 126 Z",

          // Lower palm / fingertip tuck & wrist separation slash
          "M 139 135 C 155 135, 172 132, 186 126 C 175 136, 158 141, 142 141 Z",
          "M 76 172 C 102 181, 136 181, 164 171 C 138 187, 102 187, 76 172 Z",
        ].join(" ")}
      />
    </svg>
  );
}