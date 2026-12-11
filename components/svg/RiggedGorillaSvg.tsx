import React from "react";

interface RiggedGorillaSvgProps {
  className?: string;
}

export function RiggedGorillaSvg({ className }: RiggedGorillaSvgProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Susa Ventures Silverback Gorilla"
    >
      {/* ===================================================================
          1. HIND LEGS (#gorilla-legs)
          Bent, grounded muscular hind limbs anchored at the pelvic socket
      =================================================================== */}
      <g
        id="gorilla-legs"
        style={{ transformOrigin: "100px 185px" }}
      >
        <path
          fill="currentColor"
          fillRule="evenodd"
          clipRule="evenodd"
          d={
            // Upper pelvic cap tucked cleanly into lower torso
            "M 74 176 " +
            "C 86 170, 108 171, 122 180 " +
            // Foreground right thigh & bent knee
            "C 132 186, 138 193, 136 200 " +
            "C 134 206, 129 211, 130 214 " +
            // Grounded right fore-foot
            "C 136 215, 144 217, 145 221 " +
            "C 145 222.5, 142 223, 138 223 " +
            "L 115 223 " +
            "C 112 223, 111 220, 113 216 " +
            "C 116 210, 120 203, 119 197 " +
            // Inner thigh arch separating foreground and rear legs
            "C 112 195, 101 193, 91 194 " +
            // Inner calf of rear leg descending to grounded heel
            "C 82 201, 74 209, 70 214 " +
            "C 76 215, 83 217, 84 221 " +
            "C 84 222.5, 81 223, 77 223 " +
            "L 51 223 " +
            "C 47 223, 46 219, 49 214 " +
            "C 53 207, 55 200, 52 195 " +
            // Sharp organic fur tuft at rear knee
            "L 45 193 " +
            "L 50 188 " +
            // Muscular hamstring sweeping back up to hip
            "C 52 181, 61 177, 74 176 Z"
          }
        />
      </g>

      {/* ===================================================================
          2. RAISED SWING ARM (#gorilla-arm-swing)
          Muscular arm raised overhead with hooked hand for gripping banyan roots
      =================================================================== */}
      <g
        id="gorilla-arm-swing"
        style={{ transformOrigin: "130px 95px" }}
      >
        <path
          fill="currentColor"
          fillRule="evenodd"
          clipRule="evenodd"
          d={
            // Rounded deltoid cap centered on (130, 95)
            "M 119 94 " +
            "C 120 85, 132 82, 140 89 " +
            // Outer tricep rising toward elbow
            "C 146 80, 149 71, 149 65 " +
            // Crisp organic fur barb at elbow
            "L 154 62 " +
            "L 149 58 " +
            // Tapered outer forearm ascending to wrist
            "C 148 48, 145 39, 142 32 " +
            // Curled, hooked silverback hand & gripping fingers
            "C 143 25, 139 18, 132 17 " +
            "C 125 16, 120 21, 121 28 " +
            "C 121.5 31, 124 33, 126 31 " +
            "C 126 27, 129 24, 132 25 " +
            "C 135 26, 136 30, 134 34 " +
            // Thumb ridge & inner forearm descending back into shoulder socket
            "C 131 35, 129 38, 131 41 " +
            "C 132 51, 130 64, 124 77 " +
            "C 121 83, 118 89, 119 94 Z"
          }
        />
      </g>

      {/* ===================================================================
          3. SILVERBACK TORSO (#gorilla-torso)
          Broad-shouldered chest, arched silverback spine, and engraved contours
      =================================================================== */}
      <g
        id="gorilla-torso"
        style={{ transformOrigin: "120px 140px" }}
      >
        <path
          fill="currentColor"
          fillRule="evenodd"
          clipRule="evenodd"
          d={
            // Upper neck / trapezius collar
            "M 134 75 " +
            "C 142 76, 149 80, 154 86 " +
            // Broad, deep pectoral chest curve
            "C 164 96, 169 112, 167 128 " +
            "C 165 144, 157 159, 145 170 " +
            "C 136 178, 124 184, 110 186 " +
            // Lower abdominal tuck meeting pelvis
            "C 96 188, 82 186, 72 180 " +
            // Arched dorsal spine with sharp organic fur contours
            "C 61 168, 55 153, 55 137 " +
            "C 55 131, 56 125, 58 120 " +
            // Upper dorsal fur tuft
            "L 52 117 " +
            "L 60 111 " +
            // Sweeping silverback shoulder hump rising to trapezius
            "C 68 95, 83 82, 102 77 " +
            "C 113 74, 124 74, 134 75 Z " +
            // Negative-space pectoral crease (editorial engraving cutout)
            "M 138 127 " +
            "C 148 130, 157 128, 162 122 " +
            "C 156 125, 148 126, 138 127 Z " +
            // Negative-space silverback dorsal saddle contour
            "M 76 105 " +
            "C 71 124, 72 145, 80 164 " +
            "C 75 145, 75 124, 76 105 Z " +
            // Negative-space anatomical separation groove framing the foreground arm
            "M 118 103 " +
            "C 122 124, 121 148, 116 172 " +
            "C 124 150, 126 125, 118 103 Z"
          }
        />
      </g>

      {/* ===================================================================
          4. EXPRESSIVE HEAD (#gorilla-head)
          Sagittal crest, heavy brow ridge, prognathic jaw, and negative-space ear
      =================================================================== */}
      <g
        id="gorilla-head"
        style={{ transformOrigin: "145px 78px" }}
      >
        <path
          fill="currentColor"
          fillRule="evenodd"
          clipRule="evenodd"
          d={
            // Neck base overlapping upper trapezius cleanly
            "M 132 82 " +
            "C 132 69, 135 55, 141 47 " +
            // Prominent silverback sagittal crest
            "C 145 42, 152 42, 157 46 " +
            // Heavy overarching brow ridge
            "C 164 50, 173 53, 177 58 " +
            "C 178 60, 176 62, 173 63 " +
            // Nasal bridge & sculpted snout
            "C 176 66, 182 70, 184 75 " +
            "C 185 78, 182 81, 178 82 " +
            // Set, authoritative silverback jaw & chin tuft
            "C 180 84, 180 88, 176 91 " +
            "C 171 94, 161 93, 153 90 " +
            "C 146 88, 138 86, 132 82 Z " +
            // Negative-space fierce eye socket beneath brow ridge
            "M 161 60 " +
            "C 165 58, 170 59, 172 61 " +
            "C 169 63, 164 63, 161 60 Z " +
            // Negative-space calligraphic ear swirl (echoing original Susa mark)
            "M 143 61 " +
            "C 138 61, 136 68, 139 72 " +
            "C 142 75, 147 72, 146 68 " +
            "C 145 65.5, 142 66, 142 68.5 " +
            "C 142 70, 144 70.5, 144 69 " +
            "C 144 68, 143 68, 143 68.5 Z"
          }
        />
      </g>

      {/* ===================================================================
          5. HEAVY PUNCH / POWER FORELIMB (#gorilla-arm-punch)
          Rigged at shoulder (105, 105) to slam downward onto volcano or beat chest
      =================================================================== */}
      <g
        id="gorilla-arm-punch"
        style={{ transformOrigin: "105px 105px" }}
      >
        <path
          fill="currentColor"
          fillRule="evenodd"
          clipRule="evenodd"
          d={
            // Rounded deltoid shoulder cap centered at (105, 105)
            "M 92 101 " +
            "C 95 92, 109 90, 116 98 " +
            // Inner bicep & muscular forearm descending to wrist
            "C 120 112, 119 129, 116 146 " +
            "C 114 162, 114 178, 116 191 " +
            // Heavy clenched silverback fist (knuckles & curled fingers)
            "C 124 192, 131 196, 133 203 " +
            "C 135 210, 132 218, 125 221 " +
            "C 118 223, 107 223, 100 220 " +
            "C 94 217, 92 210, 94 202 " +
            "C 95 198, 96 194, 96 190 " +
            // Outer forearm rising to elbow
            "C 91 177, 86 163, 84 150 " +
            // Sharp organic fur tuft at elbow
            "L 78 147 " +
            "L 83 141 " +
            // Bulging outer tricep returning to deltoid cap
            "C 83 126, 87 112, 92 101 Z " +
            // Negative-space clenched knuckle grooves inside fist
            "M 105 204 " +
            "C 112 204, 119 204, 125 205 " +
            "C 119 207, 112 207, 105 204 Z " +
            "M 104 212 " +
            "C 111 212, 118 212, 124 213 " +
            "C 118 215, 111 215, 104 212 Z"
          }
        />
      </g>
    </svg>
  );
}