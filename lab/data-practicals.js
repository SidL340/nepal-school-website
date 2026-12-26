/* ============================================================================
   Shree Nepal Secondary School — Nepal CDC Practical Database (Classes 8, 9, 10)
   Under Internal Assessment Standards:
     - Class 8 Science & Technology: 50 Internal Marks (10 Practicals)
     - Class 9 Science & Technology: 25 Internal Marks (10 Practicals)
     - Class 10 (SEE) Science & Technology: 25 Internal Marks (10 Practicals)
     - Bonus Enrichment: 5 Existing Interactive 3D Modules
   Every practical contains all 8 standard CDC Practical File sections:
     1. Title & Date  2. Objective  3. Apparatus  4. Theory / Principle
     5. Procedure     6. Observation & Calculation  7. Result  8. Precautions
   ============================================================================ */
(function () {
  'use strict';

  const P = [
    // ═══════════════════════════════════════════════════════════════════════
    // CLASS 8 SCIENCE & TECHNOLOGY PRACTICALS (10 Practicals · 50 Marks)
    // ═══════════════════════════════════════════════════════════════════════
    {
      id: 'c8_measure', num: '8.1', grade: 'class8', subject: 'phys', marks: 50,
      engine: 'cdc', sceneType: 'measurement',
      titleEn: 'Scientific Learning & Measurement (Length, Mass, Time)',
      titleNe: 'वैज्ञानिक सिकाइ र नाप (लम्बाइ, पिण्ड र समय)',
      objectiveEn: 'Measure length, mass, and time using standard tools, calculate arithmetic mean, and identify common laboratory apparatus.',
      objectiveNe: 'मानक उपकरण प्रयोग गरी लम्बाइ, पिण्ड र समय नाप्ने, औसत निकाल्ने र प्रयोगशाला उपकरण पहिचान गर्ने।',
      apparatus: ['Meter scale (cm/mm)', 'Digital / beam balance (g)', 'Stopwatch (s)', 'Wooden test block', 'Beaker & conical flask', 'Measuring cylinder'],
      theoryEn: 'Accurate measurement compares a physical quantity against a standard SI unit (m, kg, s). Taking three repeated trials and computing the average reduces random error: Mean = (x₁ + x₂ + x₃) / 3.',
      theoryNe: 'कुनै भौतिक परिमाणलाई मानक SI एकाइ (मिटर, किलोग्राम, सेकेन्ड) सँग तुलना गर्नु नाप हो। तीन पटक नापेर औसत निकाल्दा त्रुटि कम हुन्छ।',
      equation: 'Mean = (x₁ + x₂ + x₃) / 3  |  Volume (V) = l × b × h',
      molecules: [],
      procedure: [
        { en: 'Pick the meter scale from the rack and place the block aligned with the 0.0 cm mark.', ne: 'र्याकबाट मिटर स्केल छान्नुहोस् र वस्तुलाई ०.० से.मि. चिन्हमा मिलाएर राख्नुहोस्।' },
        { en: 'Measure length, breadth, and height across 3 readings to avoid parallax error.', ne: 'प्याराल्याक्स त्रुटि नआउने गरी लम्बाइ, चौडाइ र उचाइ ३ पटक नाप्नुहोस्।' },
        { en: 'Place the block on the balance to record mass (g) and start the stopwatch for 10 oscillations.', ne: 'तराजुमा पिण्ड (ग्राम) नाप्नुहोस् र स्टपवाचबाट समय रेकर्ड गर्नुहोस्।' },
        { en: 'Identify the beaker, flask, and measuring cylinder and record the calculated mean.', ne: 'बिकर, फ्लास्क र नाप्ने सिलिन्डर पहिचान गरी औसत मान तालिकामा भर्नुहोस्।' }
      ],
      obsHeaders: ['Trial', 'Length (cm)', 'Mass (g)', 'Time (s)'],
      obsRows: [['1', '—', '—', '—'], ['2', '—', '—', '—'], ['3', '—', '—', '—'], ['Mean', '—', '—', '—']],
      resultEn: 'The mean length, mass, time, and calculated volume of the given block were determined accurately using SI tools.',
      resultNe: 'दिइएको वस्तुको औसत लम्बाइ, पिण्ड, समय र आयतन SI एकाइमा सही तरिकाले निकालियो।',
      precautions: ['Keep your eye vertically above the scale mark to prevent parallax error.', 'Check zero reading on the balance and stopwatch before every trial.', 'Handle glassware gently with both hands.'],
      viva: [
        { q: 'What is the SI unit of mass and time?', a: 'Kilogram (kg) for mass and Second (s) for time.' },
        { q: 'Why do we take three readings instead of one?', a: 'Taking repeated readings and averaging reduces random measurement errors.' }
      ]
    },
    {
      id: 'c8_cells', num: '8.2', grade: 'class8', subject: 'bio', marks: 50,
      engine: 'legacy', legacyId: 'microscope',
      titleEn: 'Living Beings & Cells (Onion Peel & Cheek Cell)',
      titleNe: 'जीवित प्राणी र कोष (प्याजको झिल्ली र गालाको कोष)',
      objectiveEn: 'Prepare temporary slides of onion peel (plant cell) and cheek cells (animal cell) and observe them under a compound microscope.',
      objectiveNe: 'प्याजको झिल्ली (वनस्पति कोष) र गालाको कोष (प्राणी कोष) को अस्थायी स्लाइड बनाई सूक्ष्मदर्शक यन्त्रमा अवलोकन गर्ने।',
      apparatus: ['Compound microscope (10x/40x)', 'Glass slides & coverslips', 'Onion peel & methylene blue / safranin', 'Cotton swab (cheek cell)', 'Dropper & glycerine'],
      theoryEn: 'The cell is the structural and functional unit of life. Total Magnification = Ocular Lens (10x) × Objective Lens (10x / 40x / 100x). Plant cells possess a rigid cellulose cell wall and large central vacuole; animal cells lack a cell wall.',
      theoryNe: 'कोष जीवनको संरचनात्मक र क्रियात्मक एकाइ हो। जम्मा आवर्धन = आइपिस (10x) × अब्जेक्टिभ (10x/40x/100x)। वनस्पति कोषमा कोष भित्ता र ठूलो भ्याक्युल हुन्छ।',
      equation: 'Total Magnification = M_ocular × M_objective  (10x × 40x = 400x)',
      molecules: ['water'],
      procedure: [
        { en: 'Mount the compound microscope and place the prepared specimen slide on the stage.', ne: 'सूक्ष्मदर्शक यन्त्र सेट गरी तयार पारिएको स्लाइड स्टेजमा राख्नुहोस्।' },
        { en: 'Adjust the sub-stage mirror to reflect bright light through the condenser.', ne: 'तलको ऐना मिलाएर स्लाइडमा उज्यालो प्रकाश पठाउनुहोस्।' },
        { en: 'Rotate the objective turret from 10x to 40x high power.', ne: 'अब्जेक्टिभ लेन्सलाई १०x बाट ४०x मा घुमाउनुहोस्।' },
        { en: 'Turn the coarse & fine focal wheel until cell wall, nucleus, and vacuoles appear sharp; pan stage calipers to explore.', ne: 'फोकस नब घुमाई कोष भित्ता, केन्द्रक र भ्याक्युल सफा देख्नुहोस्।' }
      ],
      obsHeaders: ['Feature', 'Onion Peel (Plant Cell)', 'Cheek Cell (Animal Cell)'],
      obsRows: [['Cell wall', 'Present (Cellulose)', 'Absent'], ['Vacuole', 'Large central vacuole', 'Small / temporary'], ['Nucleus', 'Peripheral', 'Central']],
      resultEn: 'Clear rectangular onion peel cells (with cell wall) and irregular cheek cells (without cell wall) were observed.',
      resultNe: 'प्याजको झिल्लीमा कोष भित्तासहितको वनस्पति कोष र गालामा कोष भित्ता नभएको प्राणी कोष अवलोकन गरियो।',
      precautions: ['Lower the coverslip gently at 45° to avoid trapping air bubbles.', 'Use fine adjustment knob only under 40x to prevent cracking the slide.'],
      viva: [
        { q: 'Which stain is used for onion peel vs cheek cell?', a: 'Safranin for onion peel (plant cell) and Methylene Blue for cheek cells (animal cell).' },
        { q: 'What is the total magnification with 10x eyepiece and 40x objective?', a: '10 × 40 = 400 times (400x).' }
      ]
    },
    {
      id: 'c8_biodiversity', num: '8.3', grade: 'class8', subject: 'bio', marks: 50,
      engine: 'cdc', sceneType: 'biodiversity',
      titleEn: 'Biodiversity & Environment (Plant & Medicinal Herb Survey)',
      titleNe: 'जैवविविधता र वातावरण (बिरुवा र जडिबुटी सर्वेक्षण)',
      objectiveEn: 'Collect and classify local flowering (angiosperms/gymnosperms) and non-flowering plants (ferns, mosses) and survey local medicinal herbs.',
      objectiveNe: 'स्थानीय फूल फुल्ने र नफुल्ने बिरुवाहरू वर्गीकरण गर्ने र स्थानीय जडिबुटीहरूको सर्वेक्षण गर्ने।',
      apparatus: ['Specimen trays', 'Hand lens (magnifying glass)', 'Plant press & chart', 'Specimens: Fern, Moss, Marigold, Tulsi, Neem, Aloe Vera'],
      theoryEn: 'Plants are classified into Cryptogams (non-flowering: algae, bryophytes, pteridophytes) and Phanerogams (flowering/seed-bearing). Rautahat Terai hosts rich medicinal flora such as Tulsi (Ocimum tenuiflorum), Neem (Azadirachta indica), and Aloe Vera.',
      theoryNe: 'बिरुवाहरूलाई फूल नफुल्ने (क्रिप्टोग्याम्स) र फूल फुल्ने (फ्यानेरोग्याम्स) मा बाँडिन्छ। तराईमा तुलसी, नीम र घ्युकुमारी प्रमुख जडिबुटी हुन्।',
      equation: 'Kingdom Plantae → Cryptogams (Spore) | Phanerogams (Seed)',
      molecules: ['glucose'],
      procedure: [
        { en: 'Inspect each local specimen placed on the lab display trays using the hand lens.', ne: 'प्रयोगशाला ट्रेमा राखिएका स्थानीय नमुनाहरूलाई लेन्सले अवलोकन गर्नुहोस्।' },
        { en: 'Sort Moss and Fern into non-flowering plants (reproduce by spores).', ne: 'लेउ (Moss) र उन्यू (Fern) लाई फूल नफुल्ने समूहमा राख्नुहोस्।' },
        { en: 'Sort Marigold and Mustard into flowering plants (seeds inside fruits).', ne: 'सयपत्री र तोरीलाई फूल फुल्ने समूहमा राख्नुहोस्।' },
        { en: 'Document local medicinal uses of Tulsi, Neem, and Aloe Vera.', ne: 'तुलसी, नीम र घ्युकुमारीका औषधीय उपयोगहरू टिप्पणी गर्नुहोस्।' }
      ],
      obsHeaders: ['Plant Name', 'Group', 'Reproduction', 'Medicinal Use'],
      obsRows: [['Moss / Fern', 'Non-flowering', 'Spores', 'Soil moisture'], ['Marigold / Mustard', 'Flowering', 'Seeds', 'Ornamental / Oil'], ['Tulsi / Neem', 'Medicinal Herb', 'Seeds', 'Cough / Antiseptic']],
      resultEn: 'Local specimens were accurately classified into flowering, non-flowering, and medicinal plant categories.',
      resultNe: 'स्थानीय बिरुवाहरूलाई फूल फुल्ने, नफुल्ने र औषधीय जडिबुटीमा वर्गीकरण गरियो।',
      precautions: ['Never uproot rare or protected wild plants; collect only a small twig or leaf.', 'Wash hands after handling unfamiliar wild specimens.'],
      viva: [
        { q: 'How do ferns reproduce without flowers?', a: 'Through spores located inside sori on the underside of leaves.' },
        { q: 'Name two medicinal plants common in Rautahat.', a: 'Tulsi (Holy Basil) and Neem (Azadirachta indica).' }
      ]
    },
    {
      id: 'c8_motion', num: '8.4', grade: 'class8', subject: 'phys', marks: 50,
      engine: 'cdc', sceneType: 'motion',
      titleEn: 'Force & Motion (Speed & Acceleration of Rolling Sphere)',
      titleNe: 'बल र गति (गुड्ने वस्तुको गति र त्वरण)',
      objectiveEn: 'Measure average speed and uniform acceleration of a steel sphere rolling down an inclined ramp using a meter scale and stopwatch.',
      objectiveNe: 'ढल्केको फल्याकमा गुड्ने बलको गति र त्वरण मिटर स्केल र स्टपवाचले नाप्ने।',
      apparatus: ['Wooden inclined ramp', 'Steel sphere (marble)', 'Meter scale (100 cm)', 'Stopwatch (0.01 s)', 'Support blocks'],
      theoryEn: 'For a ball starting from rest (u = 0) down a smooth ramp, average speed v_avg = s / t, final velocity v = 2s / t, and acceleration a = (v − u) / t = 2s / t². Increasing ramp angle increases the gravity component g·sinθ.',
      theoryNe: 'विराम अवस्था (u = 0) बाट गुड्ने वस्तुको औसत गति v_avg = s / t र त्वरण a = 2s / t² हुन्छ। ढलान बढाउँदा त्वरण बढ्छ।',
      equation: 'v_avg = s / t  |  v = 2s / t  |  a = 2s / t²',
      molecules: [],
      procedure: [
        { en: 'Place the inclined ramp and support blocks on the bench.', ne: 'बेन्चमा ढल्केको फल्याक र सपोर्ट ब्लक मिलाउनुहोस्।' },
        { en: 'Attach the meter scale along the ramp to mark distance s (m).', ne: 'फल्याकमा दूरी नाप्न मिटर स्केल राख्नुहोस्।' },
        { en: 'Adjust ramp angle and release the steel sphere from rest.', ne: 'ढलान कोण मिलाई स्टिल बललाई शून्य गतिबाट छोड्नुहोस्।' },
        { en: 'Record time t and compute speed and acceleration.', ne: 'समय (t) नापी गति र त्वरण गणना गर्नुहोस्।' }
      ],
      obsHeaders: ['Angle (°)', 'Distance s (m)', 'Time t (s)', 'a = 2s/t² (m/s²)'],
      obsRows: [['10°', '1.00', '—', '—'], ['20°', '1.00', '—', '—'], ['30°', '1.00', '—', '—']],
      resultEn: 'Speed and acceleration increase proportionally as the inclination angle increases.',
      resultNe: 'ढलानको कोण बढाउँदा गुड्ने वस्तुको गति र त्वरण बढ्ने प्रमाणित भयो।',
      precautions: ['Release the ball gently without pushing so initial velocity u = 0.', 'Ensure the ramp surface is smooth and straight.'],
      viva: [
        { q: 'What is the SI unit of acceleration?', a: 'Meter per second squared (m/s²).' },
        { q: 'Why does the ball accelerate down the ramp?', a: 'Because a component of gravitational force (mg·sinθ) pulls it down the slope.' }
      ]
    },
    {
      id: 'c8_pressure', num: '8.5', grade: 'class8', subject: 'phys', marks: 50,
      engine: 'cdc', sceneType: 'pressure',
      titleEn: 'Liquid Pressure (Perforated Bottle) & Atmospheric Pressure',
      titleNe: 'तरल चाप (प्वाल पारिएको बोतल) र वायुमण्डलीय चाप',
      objectiveEn: 'Demonstrate that liquid pressure increases with depth (P = hρg) using a perforated bottle and verify atmospheric pressure.',
      objectiveNe: 'गहिराइ बढ्दा तरल चाप बढ्छ (P = hρg) भन्ने प्वाल पारिएको बोतलबाट देखाउने।',
      apparatus: ['Tall perforated plastic bottle (3 holes: h₁, h₂, h₃)', 'Water supply & colored dye', 'Catch trough', 'Meter ruler', 'Inverted glass + cardboard (air pressure)'],
      theoryEn: 'Hydrostatic pressure depends directly on depth (h), liquid density (ρ), and gravity (g): P = hρg. Hence the lowest hole shoots water the farthest horizontal distance. An inverted glass sealed by cardboard stays filled because atmospheric pressure (~101.3 kPa) pushes upwards.',
      theoryNe: 'तरलको चाप गहिराइ (h), घनत्व (ρ) र गुरुत्वप्रवेग (g) मा भर पर्छ: P = hρg। त्यसैले सबैभन्दा तल्लो प्वालबाट पानी टाढासम्म पुग्छ।',
      equation: 'P = h · ρ · g  (ρ_water = 1000 kg/m³, g = 9.8 m/s²)',
      molecules: ['water'],
      procedure: [
        { en: 'Place the tall bottle with 3 vertical holes (top, middle, bottom) above the tray.', ne: 'तीनवटा प्वाल भएको बोतल ट्रेमाथि राख्नुहोस्।' },
        { en: 'Fill the bottle with colored water while holes are sealed.', ne: 'प्वाल बन्द गरी बोतलमा रंगीन पानी भर्नुहोस्।' },
        { en: 'Unseal all 3 holes simultaneously and compare jet horizontal distances.', ne: 'सबै प्वाल एकैसाथ खोली पानीको धाराको दूरी तुलना गर्नुहोस्।' },
        { en: 'Observe the inverted cardboard-covered tumbler holding water by air pressure.', ne: 'वायुमण्डलीय चापले कार्डबोर्ड अड्किएको प्रयोग हेर्नुहोस्।' }
      ],
      obsHeaders: ['Hole Position', 'Depth h (m)', 'Pressure P = hρg (Pa)', 'Jet Range'],
      obsRows: [['Top', '0.10', '980', 'Shortest'], ['Middle', '0.20', '1960', 'Medium'], ['Bottom', '0.30', '2940', 'Farthest']],
      resultEn: 'Liquid pressure increases linearly with depth, and atmospheric pressure acts in all directions.',
      resultNe: 'गहिराइ बढेसँगै तरल चाप बढ्छ र वायुमण्डलीय चापले सबै दिशामा बल लगाउँछ भन्ने प्रमाणित भयो।',
      precautions: ['Keep water level refilled so depth remains comparable.', 'Ensure the cardboard makes an airtight seal over the glass rim.'],
      viva: [
        { q: 'Why are dam walls made thicker at the bottom?', a: 'Because water pressure (P = hρg) is greatest at the bottom of the dam.' }
      ]
    },
    {
      id: 'c8_heat', num: '8.6', grade: 'class8', subject: 'phys', marks: 50,
      engine: 'cdc', sceneType: 'heat',
      titleEn: 'Heat (Thermometer Curve & Thermal Expansion)',
      titleNe: 'ताप (थर्मोमिटर र तापीय प्रसारण)',
      objectiveEn: 'Measure temperature changes during heating and cooling using a lab thermometer and demonstrate thermal expansion with a ball-and-ring apparatus.',
      objectiveNe: 'प्रयोगशाला थर्मोमिटरबाट तापक्रम परिवर्तन नाप्ने र बल-र-रिङबाट तापीय प्रसारण देखाउने।',
      apparatus: ['Laboratory thermometer (−10 to 110°C)', 'Beaker with water & tripod stand', 'Bunsen / spirit burner', 'Brass ball-and-ring apparatus', 'Stopwatch'],
      theoryEn: 'When heat energy is absorbed, particle kinetic energy increases: thermometer mercury rises and solid brass expands (ΔL = αL₀ΔT) so the heated ball no longer passes through the unheated ring.',
      theoryNe: 'ताप दिँदा अणुहरूको गतिज ऊर्जा बढ्छ, थर्मोमिटरको पारो माथि चढ्छ र तातेको पित्तलको बल फुलेर रिङबाट छिर्दैन।',
      equation: 'Q = m · c · ΔT  |  ΔL = α · L₀ · ΔT',
      molecules: ['water'],
      procedure: [
        { en: 'Place tripod stand, water beaker, and thermometer (bulb not touching bottom).', ne: 'ट्राइपडमा बिकर र थर्मोमिटर राख्नुहोस्।' },
        { en: 'Ignite the burner and record temperature every minute as heating progresses.', ne: 'बर्नर बालेर तापक्रम वृद्धि अवलोकन गर्नुहोस्।' },
        { en: 'Show the unheated brass ball passing easily through the metal ring.', ne: 'चिसो पित्तलको बल रिङबाट सजिलै छिरेको हेर्नुहोस्।' },
        { en: 'Heat the brass ball and observe that it expands and stops on top of the ring.', ne: 'बल तताएपछि फुलेर रिङमा अड्किएको देखाउनुहोस्।' }
      ],
      obsHeaders: ['State', 'Temp (°C)', 'Ball vs Ring'],
      obsRows: [['Room Temp', '25°C', 'Passes easily'], ['Heated', '90°C', 'Stuck (Expanded)'], ['Cooled', '30°C', 'Passes again']],
      resultEn: 'Temperature rises with absorbed heat, and solids expand on heating and contract on cooling.',
      resultNe: 'ताप्दा तापक्रम बढ्छ र ठोस वस्तु ताप्दा फैलिने तथा चिसो हुँदा खुम्चिने प्रमाणित भयो।',
      precautions: ['Do not touch the thermometer bulb to the heated glass bottom.', 'Hold the brass ball handle using insulated tongs only.'],
      viva: [
        { q: 'Why are small gaps left between railway tracks?', a: 'To allow thermal expansion in hot summer without bending the rails.' }
      ]
    },
    {
      id: 'c8_light', num: '8.7', grade: 'class8', subject: 'phys', marks: 50,
      engine: 'cdc', sceneType: 'mirrors',
      titleEn: 'Light (Laws of Reflection & Concave/Convex Mirrors)',
      titleNe: 'प्रकाश (परावर्तनका नियम र अवतल/उत्तल ऐना)',
      objectiveEn: 'Verify the laws of reflection using a plane mirror and ray pins, and observe image characteristics in concave and convex mirrors.',
      objectiveNe: 'समतल ऐनाबाट परावर्तनका नियम प्रमाणित गर्ने र अवतल/उत्तल ऐनामा बन्ने आकृति हेर्ने।',
      apparatus: ['Plane mirror on wooden stand', 'Optical pins / laser ray box', 'Protractor sheet', 'Concave mirror (f = 15 cm)', 'Convex mirror (f = −15 cm)'],
      theoryEn: 'Laws of Reflection: (1) Angle of incidence equals angle of reflection (∠i = ∠r). (2) Incident ray, reflected ray, and normal lie in the same plane. Concave mirrors converge parallel rays; convex mirrors diverge them to produce virtual diminished images.',
      theoryNe: 'परावर्तनका नियम: (१) आपतित कोण र परावर्तित कोण बराबर हुन्छन् (∠i = ∠r)। (२) आपतित, परावर्तित र अभिलम्ब एउटै समतलमा पर्दछन्।',
      equation: '∠i = ∠r  |  1/f = 1/u + 1/v',
      molecules: [],
      procedure: [
        { en: 'Mount the plane mirror vertically on the protractor sheet.', ne: 'प्रोट्र्याक्टर पानामा समतल ऐना ठड्याएर राख्नुहोस्।' },
        { en: 'Switch on the ray box and vary incident angle ∠i from 15° to 75°.', ne: 'किरण बाकस बालेर आपतित कोण ∠i १५° देखि ७५° सम्म बदल्नुहोस्।' },
        { en: 'Verify that ∠r always matches ∠i on the protractor.', ne: 'परावर्तित कोण ∠r सधैं ∠i बराबर भएको जाँच्नुहोस्।' },
        { en: 'Switch between Concave and Convex mirrors to compare converging vs diverging rays.', ne: 'अवतल र उत्तल ऐना बदलेर किरणको प्रवृत्ति तुलना गर्नुहोस्।' }
      ],
      obsHeaders: ['Trial', 'Angle ∠i', 'Angle ∠r', 'Difference'],
      obsRows: [['1', '30°', '30°', '0°'], ['2', '45°', '45°', '0°'], ['3', '60°', '60°', '0°']],
      resultEn: '∠i = ∠r holds for all trials. Concave mirrors converge light; convex mirrors diverge light.',
      resultNe: 'सबै परीक्षणमा ∠i = ∠r प्रमाणित भयो। अवतलले किरण एकत्रित र उत्तलले छर्छ।',
      precautions: ['Draw the mirror line sharply before reading angles.', 'Never stare directly into the laser beam.'],
      viva: [
        { q: 'Why are convex mirrors used as vehicle rear-view mirrors?', a: 'They always produce erect, diminished images giving a wide field of view.' }
      ]
    },
    {
      id: 'c8_electricity', num: '8.8', grade: 'class8', subject: 'phys', marks: 50,
      engine: 'cdc', sceneType: 'circuits',
      titleEn: 'Circuits (Series/Parallel), Conductors & Electromagnet',
      titleNe: 'विद्युत परिपथ, सुचालक/कुचालक र विद्युत चुम्बक',
      objectiveEn: 'Build simple series and parallel bulb circuits, test conductors vs insulators, and construct an iron-nail electromagnet.',
      objectiveNe: 'श्रेणीक्रम र समानान्तर परिपथ बनाउने, सुचालक/कुचालक जाँच्ने र विद्युत चुम्बक तयार पार्ने।',
      apparatus: ['6V DC battery pack', '2 filament bulbs + holders', 'Switch & copper wires', 'Test samples: Copper, Iron, Plastic, Wood, Rubber', 'Iron nail + coiled insulated wire + paperclips'],
      theoryEn: 'In series, total resistance R = R₁ + R₂ (dimmer bulbs; breaking one cuts both). In parallel, both bulbs get full battery voltage (brighter, independent). Current through a coiled wire creates a magnetic field that magnetizes the iron core.',
      theoryNe: 'श्रेणीक्रममा बल्व मधुरो बल्छन् तर समानान्तरमा दुवै पूर्ण चमकमा बल्छन्। तारमा विद्युत पठाउँदा फलामे किला विद्युत चुम्बक बन्छ।',
      equation: 'Series: R = R₁ + R₂  |  Parallel: 1/R = 1/R₁ + 1/R₂',
      molecules: [],
      procedure: [
        { en: 'Connect battery, switch, and two bulbs in Series and observe brightness.', ne: 'ब्याट्री, स्विच र दुई बल्व श्रेणीक्रममा जोड्नुहोस्।' },
        { en: 'Rewire the bulbs in Parallel and compare brightness.', ne: 'बल्वहरूलाई समानान्तर जोडेर उज्यालो तुलना गर्नुहोस्।' },
        { en: 'Insert Copper, Plastic, Wood, and Iron into the test gap.', ne: 'तामा, प्लास्टिक, काठ र फलाम राखेर सुचालक/कुचालक जाँच्नुहोस्।' },
        { en: 'Energize the coiled iron nail to attract steel paperclips.', ne: 'तार बेरेको किलामा विद्युत पठाई पेपरक्लिप तान्नुहोस्।' }
      ],
      obsHeaders: ['Test Mode', 'Observation'],
      obsRows: [['Series circuit', 'Dimmer; removing 1 breaks all'], ['Parallel circuit', 'Full brightness; independent'], ['Copper / Iron', 'Conductor (bulb glows)'], ['Plastic / Wood', 'Insulator (no glow)']],
      resultEn: 'Parallel circuits keep full voltage across loads; copper/iron conduct electricity; coiled iron acts as an electromagnet.',
      resultNe: 'समानान्तरमा बल्व चहकिलो बल्छन्, धातु सुचालक हुन्छन् र विद्युतले चुम्बकत्व उत्पन्न गर्छ।',
      precautions: ['Switch off the battery when rewiring or when the electromagnet nail gets warm.'],
      viva: [
        { q: 'Why are household lights wired in parallel?', a: 'So each appliance receives full 220V and works independently.' }
      ]
    },
    {
      id: 'c8_separation', num: '8.9', grade: 'class8', subject: 'chem', marks: 50,
      engine: 'cdc', sceneType: 'separation',
      titleEn: 'Matter & Separation (Filtration, Distillation & Chromatography)',
      titleNe: 'पदार्थ र पृथकीकरण (छान्ने, आसवन र क्रोमाटोग्राफी)',
      objectiveEn: 'Separate heterogeneous and homogeneous mixtures using filtration, simple distillation, and paper chromatography.',
      objectiveNe: 'फिल्ट्रेशन, डिस्टिलेशन र पेपर क्रोमाटोग्राफी विधिद्वारा मिश्रणहरू छुट्याउने।',
      apparatus: ['Filter funnel, filter paper & beaker', 'Muddy water sample', 'Distillation flask, condenser & salt water', 'Chromatography paper strip, black ink & solvent'],
      theoryEn: 'Filtration separates insoluble solids from liquids using porous paper. Distillation separates liquids/solutes by boiling point difference (evaporation + condensation). Chromatography separates dissolved pigments based on differential solubility/capillary rise.',
      theoryNe: 'अघुलनशील ठोस छान्न फिल्ट्रेशन, क्वथनांकको फरकले छुट्याउन डिस्टिलेशन र रङका घटक छुट्याउन क्रोमाटोग्राफी प्रयोग हुन्छ।',
      equation: 'Rf = Distance travelled by pigment / Distance travelled by solvent',
      molecules: ['water', 'ethanol'],
      procedure: [
        { en: 'Fold filter paper into the funnel and pour muddy water to collect clear filtrate.', ne: 'फनेलमा फिल्टर पेपर राखी धमिलो पानी छान्नुहोस्।' },
        { en: 'Heat salt water in the distillation flask; condense steam into pure distilled water.', ne: 'नुनिलो पानी उमाल्दा आएको बाफलाई चिस्याएर शुद्ध पानी संकलन गर्नुहोस्।' },
        { en: 'Dip the ink-spotted chromatography strip into water/ethanol and watch color bands split.', ne: 'मसी थोपा हालेको क्रोमाटोग्राफी पेपर घोलकमा डुबाई रङ छुट्याउनुहोस्।' }
      ],
      obsHeaders: ['Method', 'Mixture', 'Separated Components'],
      obsRows: [['Filtration', 'Mud + Water', 'Mud (residue) + Water (filtrate)'], ['Distillation', 'Salt + Water', 'Salt + Pure Water'], ['Chromatography', 'Black Ink', 'Blue, Yellow, Red bands']],
      resultEn: 'All three mixtures were successfully separated using physical property differences.',
      resultNe: 'तीनै मिश्रणहरूलाई भौतिक गुणको आधारमा सफलतापूर्वक छुट्याइयो।',
      precautions: ['Do not submerge the ink spot directly below the solvent level in chromatography.'],
      viva: [
        { q: 'Which method produces pure drinking water from salty water?', a: 'Simple distillation (evaporation followed by condensation).' }
      ]
    },
    {
      id: 'c8_acids', num: '8.10', grade: 'class8', subject: 'chem', marks: 50,
      engine: 'cdc', sceneType: 'acids_bases',
      titleEn: 'Acids, Bases & Salts (Indicators on Household Substances)',
      titleNe: 'अम्ल, क्षार र लवण (घरेलु पदार्थको सूचक परीक्षण)',
      objectiveEn: 'Test lemon juice, soap water, and common salt solution using litmus paper, methyl orange, and phenolphthalein.',
      objectiveNe: 'कागतीको रस, साबुन पानी र नुन घोललाई लिटमस, मिथाइल अरेन्ज र फेनोल्फथेलिनले परीक्षण गर्ने।',
      apparatus: ['Test tube rack & 3 test tubes', 'Lemon juice (citric acid)', 'Soap water (alkaline)', 'Salt solution (neutral)', 'Red/Blue litmus, Methyl orange, Phenolphthalein'],
      theoryEn: 'Acids (pH < 7) turn blue litmus red and methyl orange red/pink, while staying colorless in phenolphthalein. Bases (pH > 7) turn red litmus blue, methyl orange yellow, and phenolphthalein bright pink. Neutral salts (pH = 7) cause no indicator shift.',
      theoryNe: 'अम्लले नीलो लिटमस रातो बनाउँछ। क्षारले रातो लिटमस नीलो र फेनोल्फथेलिन गुलाबी बनाउँछ। लवण उदासीन हुन्छ।',
      equation: 'H⁺ (Acid, pH < 7)  |  OH⁻ (Base, pH > 7)  |  NaCl (Neutral, pH = 7)',
      molecules: ['citric_acid', 'acetic_acid', 'phenolphthalein', 'methyl_orange'],
      procedure: [
        { en: 'Place the 3 test tubes containing Lemon Juice, Soap Water, and Salt Solution.', ne: 'कागती रस, साबुन पानी र नुन घोल भएका ३ टेस्ट ट्युब राख्नुहोस्।' },
        { en: 'Dip red and blue litmus papers into each sample.', ne: 'हरेक घोलमा रातो र नीलो लिटमस डुबाउनुहोस्।' },
        { en: 'Add 2 drops of Methyl Orange to observe red / yellow / orange changes.', ne: 'मिथाइल अरेन्जका २ थोपा हालेर रङ हेर्नुहोस्।' },
        { en: 'Add 2 drops of Phenolphthalein and record the bright pink shift in soap water.', ne: 'फेनोल्फथेलिन हाल्दा साबुन पानी गुलाबी भएको हेर्नुहोस्।' }
      ],
      obsHeaders: ['Sample', 'Litmus', 'Methyl Orange', 'Phenolphthalein', 'Nature'],
      obsRows: [['Lemon Juice', 'Blue → Red', 'Pink/Red', 'Colorless', 'Acidic'], ['Soap Water', 'Red → Blue', 'Yellow', 'Pink', 'Basic'], ['Salt Solution', 'No change', 'Orange', 'Colorless', 'Neutral']],
      resultEn: 'Lemon juice is acidic, soap water is basic, and common salt solution is neutral.',
      resultNe: 'कागतीको रस अम्लीय, साबुन पानी क्षारीय र नुनको घोल उदासीन भएको प्रमाणित भयो।',
      precautions: ['Never taste unknown chemicals in the lab; always use indicators.', 'Use clean droppers to avoid cross-contamination.'],
      viva: [
        { q: 'Which acid is present in lemon juice?', a: 'Citric acid (C₆H₈O₇).' },
        { q: 'What color does phenolphthalein turn in soap water?', a: 'Bright pink / magenta.' }
      ]
    },

    // ═══════════════════════════════════════════════════════════════════════
    // CLASS 9 SCIENCE & TECHNOLOGY PRACTICALS (10 Practicals · 25 Marks)
    // ═══════════════════════════════════════════════════════════════════════
    {
      id: 'c9_vernier', num: '9.1', grade: 'class9', subject: 'phys', marks: 25,
      engine: 'cdc', sceneType: 'vernier',
      titleEn: 'Vernier Calipers & Micrometer Screw Gauge',
      titleNe: 'भर्नियर क्यालिपर्स र स्क्रु गेज (Least Count)',
      objectiveEn: 'Determine least count and measure diameter/thickness of small objects using Vernier calipers and a micrometer screw gauge.',
      objectiveNe: 'भर्नियर क्यालिपर्स र स्क्रु गेजको अल्पतमाङ्क (Least Count) निकाली सानो वस्तुको व्यास/मोटाइ नाप्ने।',
      apparatus: ['Vernier calipers (LC = 0.01 cm)', 'Micrometer screw gauge (LC = 0.01 mm)', 'Metal cylinder & copper wire'],
      theoryEn: 'Vernier Least Count (LC) = 1 MSD − 1 VSD = 0.1 mm = 0.01 cm. Reading = MSR + (VSR × LC). Screw Gauge LC = Pitch / No. of circular scale divisions = 1 mm / 100 = 0.01 mm.',
      theoryNe: 'भर्नियरको अल्पतमाङ्क = १ MSD − १ VSD = ०.०१ से.मि.। स्क्रु गेजको अल्पतमाङ्क = पिच / वृत्ताकार भाग संख्या = ०.०१ मि.मि.।',
      equation: 'Total Reading = MSR + (VSR × LC) − Zero Error',
      molecules: [],
      procedure: [
        { en: 'Close jaws of the Vernier calipers and check zero alignment.', ne: 'भर्नियर क्यालिपर्सको जबडा जोडेर शून्य त्रुटि जाँच्नुहोस्।' },
        { en: 'Grip the metal cylinder gently and read MSR + VSR × 0.01 cm.', ne: 'धातुको बेलना च्यापी मुख्य र भर्नियर स्केल पढ्नुहोस्।' },
        { en: 'Use the micrometer screw gauge slider to read wire diameter in mm.', ne: 'स्क्रु गेज प्रयोग गरी तारको व्यास मि.मि. मा नाप्नुहोस्।' }
      ],
      obsHeaders: ['Instrument', 'Least Count', 'MSR', 'VSR / CSR', 'Total'],
      obsRows: [['Vernier Calipers', '0.01 cm', '—', '—', '—'], ['Screw Gauge', '0.01 mm', '—', '—', '—']],
      resultEn: 'Precise dimensions were obtained down to 0.01 cm (Vernier) and 0.01 mm (screw gauge).',
      resultNe: 'भर्नियरबाट ०.०१ से.मि. र स्क्रु गेजबाट ०.०१ मि.मि. सम्मको सटीक नाप लिइयो।',
      precautions: ['Do not over-tighten the jaws or thimble; use the ratchet stop.', 'Always inspect and subtract zero error.'],
      viva: [
        { q: 'Define Least Count (LC).', a: 'The smallest measurement an instrument can accurately read.' }
      ]
    },
    {
      id: 'c9_classification', num: '9.2', grade: 'class9', subject: 'bio', marks: 25,
      engine: 'cdc', sceneType: 'specimens',
      titleEn: 'Classification of Living Beings (Amoeba, Hydra, Earthworm & Vertebrate)',
      titleNe: 'जीवहरूको वर्गीकरण (एमिबा, हाइड्रा, गँड्यौला र मेरुदण्डी)',
      objectiveEn: 'Observe permanent slides and museum specimens of invertebrates (Amoeba, Hydra, Earthworm) and vertebrates (fish/frog).',
      objectiveNe: 'अकशेरुकी (एमिबा, हाइड्रा, गँड्यौला) र कशेरुकी जीवहरूको नमुना अवलोकन र वर्गीकरण गर्ने।',
      apparatus: ['Museum specimen jars', 'Prepared slides', 'Hand lens', 'Observation chart'],
      theoryEn: 'Organisms are grouped by body symmetry, cell organization, and vertebral column: Protozoa (Amoeba, pseudopodia), Coelenterata (Hydra, tentacles), Annelida (Earthworm, segmented body), and Chordata/Vertebrata (fish, gills, fins).',
      theoryNe: 'जीवहरूलाई कोषीय बनावट, खण्डीकरण र मेरुदण्डको आधारमा प्रोटोजोआ (एमिबा), सिलेन्टरेटा (हाइड्रा), एनिलिडा (गँड्यौला) र कर्डेटामा वर्गीकरण गरिन्छ।',
      equation: 'Invertebrata (No backbone)  vs  Vertebrata (Backbone present)',
      molecules: [],
      procedure: [
        { en: 'Pick each museum jar/slide from the rack onto the inspection bench.', ne: 'र्याकबाट प्रत्येक नमुना जार बेन्चमा राख्नुहोस्।' },
        { en: 'Click/inspect Amoeba (unicellular), Hydra (tentacles), Earthworm (clitellum + segments), and Fish (scales/fins).', ne: 'एमिबा, हाइड्रा, गँड्यौला र माछाका मुख्य लक्षण पहिचान गर्नुहोस्।' }
      ],
      obsHeaders: ['Specimen', 'Phylum', 'Key Identifying Feature'],
      obsRows: [['Amoeba', 'Protozoa', 'Unicellular, pseudopodia'], ['Hydra', 'Coelenterata', 'Tentacles, budding'], ['Earthworm', 'Annelida', 'Segmented body, clitellum'], ['Fish (Rohu)', 'Chordata', 'Gills, fins, backbone']],
      resultEn: 'Key morphological features distinguishing invertebrates from vertebrates were verified.',
      resultNe: 'अकशेरुकी र कशेरुकी जीवका मुख्य पहिचान लक्षणहरू अध्ययन गरियो।',
      precautions: ['Do not open formalin-preserved museum jars.', 'Handle glass specimen jars with dry hands.'],
      viva: [
        { q: 'Which organ helps Amoeba move and capture food?', a: 'Pseudopodia (false feet).' }
      ]
    },
    {
      id: 'c9_tissues', num: '9.3', grade: 'class9', subject: 'bio', marks: 25,
      engine: 'cdc', sceneType: 'tissues',
      titleEn: 'Life Processes & Tissues (Xylem/Phloem & Animal Tissues)',
      titleNe: 'जैविक प्रक्रिया र तन्तु (जाइलम, फ्लोएम र प्राणी तन्तु)',
      objectiveEn: 'Observe and compare plant conducting tissues (xylem, phloem) and animal tissues (epithelial, muscular, nervous).',
      objectiveNe: 'वनस्पति तन्तु (जाइलम, फ्लोएम) र प्राणी तन्तु (एपिथेलियल, मांसपेशी, स्नायु) को अवलोकन गर्ने।',
      apparatus: ['Compound microscope', 'Permanent slides: Xylem, Phloem, Epithelial, Muscular, Neuron'],
      theoryEn: 'Xylem transports water/minerals upwards (dead lignified vessels); Phloem translocates food bidirectionally (sieve tubes). Animal tissues specialize in lining (epithelial), contraction (muscular), and electrical signal relay (nervous).',
      theoryNe: 'जाइलमले पानी र खनिज, फ्लोएमले खाना ओसार्छ। एपिथेलियलले सुरक्षा, मांसपेशीले चाल र स्नायु तन्तुले सन्देश प्रवाह गर्छ।',
      equation: 'Xylem: Water ↑ (Roots → Leaves)  |  Phloem: Food ⇅',
      molecules: ['glucose', 'water'],
      procedure: [
        { en: 'Load each permanent tissue slide onto the microscope viewer.', ne: 'प्रत्येक स्थायी तन्तु स्लाइड सूक्ष्मदर्शकमा राख्नुहोस्।' },
        { en: 'Switch between Xylem/Phloem, Epithelial, Muscular, and Nervous views to inspect structure and function.', ne: 'जाइलम, फ्लोएम र प्राणी तन्तुहरू स्विच गरेर बनावट तुलना गर्नुहोस्।' }
      ],
      obsHeaders: ['Tissue', 'Type', 'Primary Function'],
      obsRows: [['Xylem', 'Plant', 'Water & mineral transport'], ['Phloem', 'Plant', 'Food translocation'], ['Epithelial', 'Animal', 'Protective lining'], ['Muscular', 'Animal', 'Movement & contraction'], ['Nervous', 'Animal', 'Impulse transmission']],
      resultEn: 'Distinct cellular shapes of plant vascular and animal specialized tissues were observed.',
      resultNe: 'वनस्पति र प्राणी तन्तुहरूको विशेष कोषीय बनावट र कार्य पहिचान गरियो।',
      precautions: ['Keep objective lenses clean and avoid scratching permanent slides.'],
      viva: [
        { q: 'Which plant tissue is responsible for upward water transport?', a: 'Xylem.' }
      ]
    },
    {
      id: 'c9_adaptation', num: '9.4', grade: 'class9', subject: 'bio', marks: 25,
      engine: 'cdc', sceneType: 'adaptation',
      titleEn: 'Evolution & Adaptation (Hydrilla vs. Cactus)',
      titleNe: 'विकास र अनुकूलन (हाइड्रिला र सिउँडी)',
      objectiveEn: 'Compare morphological adaptations of a hydrophyte (Hydrilla) and a xerophyte (Cactus).',
      objectiveNe: 'जलोद्भिद (हाइड्रिला) र मरुद्भिद (सिउँडी) का शारीरिक अनुकूलन गुणहरू तुलना गर्ने।',
      apparatus: ['Hydrilla twig in water beaker', 'Potted Cactus specimen', 'Hand lens'],
      theoryEn: 'Hydrophytes (Hydrilla) have thin ribbon-like leaves, air spaces (aerenchyma) for buoyancy, and waxy-free cuticles to absorb water directly. Xerophytes (Cactus) have fleshy green photosynthetic stems, spines (modified leaves) to cut transpiration, and thick waxy cuticles.',
      theoryNe: 'हाइड्रिलामा हावा भरिएका कोष (एरेनकाइमा) र पातला पात हुन्छन्। सिउँडीमा पानी बचाउन पात काँडामा फेरिएका हुन्छन् र डाँठ हरियो-मांसल हुन्छ।',
      equation: 'Habitat pressure → Structural modification → Survival advantage',
      molecules: ['water'],
      procedure: [
        { en: 'Place the Hydrilla aquarium beaker and Cactus pot side by side.', ne: 'हाइड्रिलाको बिकर र सिउँडीको गमला सँगै राख्नुहोस्।' },
        { en: 'Inspect stem, leaf shape, cuticle, and buoyancy/water-storage features.', ne: 'डाँठ, पात, क्युटिकल र पानी सञ्चय गुणहरू अवलोकन गर्नुहोस्।' }
      ],
      obsHeaders: ['Feature', 'Hydrilla (Hydrophyte)', 'Cactus (Xerophyte)'],
      obsRows: [['Leaves', 'Thin, whorled, submerged', 'Modified into spines'], ['Stem', 'Soft with aerenchyma', 'Thick, fleshy, green'], ['Cuticle', 'Absent / very thin', 'Thick waxy layer']],
      resultEn: 'Both plants show clear anatomical adaptations suited to aquatic and arid environments.',
      resultNe: 'दुवै बिरुवामा पानी र सुख्खा वातावरणअनुसार स्पष्ट अनुकूलन देखियो।',
      precautions: ['Handle Cactus gently with forceps/gloves to avoid spine pricks.'],
      viva: [
        { q: 'Why are cactus leaves modified into spines?', a: 'To drastically reduce water loss by transpiration and protect against grazers.' }
      ]
    },
    {
      id: 'c9_newton', num: '9.5', grade: 'class9', subject: 'phys', marks: 25,
      engine: 'cdc', sceneType: 'newton',
      titleEn: "Newton's Laws of Motion (Trolley & Spring Balance)",
      titleNe: 'न्युटनका गतिको नियम (ट्रली र स्प्रिङ ब्यालेन्स)',
      objectiveEn: "Verify Newton's second law (F = m × a) using a dynamics trolley, slotted weights, and spring balance.",
      objectiveNe: 'ट्रली, ढक र स्प्रिङ ब्यालेन्सको सहायताले न्युटनको दोस्रो नियम (F = m × a) प्रमाणित गर्ने।',
      apparatus: ['Low-friction dynamics trolley', 'Slotted weights (100g–500g)', 'Spring balance (0–10 N)', 'Stopwatch & track'],
      theoryEn: "Newton's 2nd Law states acceleration is directly proportional to net force and inversely proportional to mass: F = m × a.",
      theoryNe: 'कुनै वस्तुमा उत्पन्न त्वरण लागू गरिएको बलसँग समानुपाती र पिण्डसँग व्युत्क्रमानुपाती हुन्छ: F = m × a।',
      equation: 'F = m × a  |  a = F / m',
      molecules: [],
      procedure: [
        { en: 'Place the dynamics track, trolley, and hooked spring balance.', ne: 'ट्र्याक, ट्रली र स्प्रिङ ब्यालेन्स मिलाउनुहोस्।' },
        { en: 'Vary applied Force (F) and Trolley Mass (m) using the sliders.', ne: 'बल (F) र पिण्ड (m) बदलेर त्वरण अवलोकन गर्नुहोस्।' },
        { en: 'Launch the trolley and verify measured acceleration equals F / m.', ne: 'ट्रली चलाएर त्वरण = F / m प्रमाणित गर्नुहोस्।' }
      ],
      obsHeaders: ['Force F (N)', 'Mass m (kg)', 'a = F/m (m/s²)'],
      obsRows: [['2.0', '1.0', '2.0'], ['4.0', '1.0', '4.0'], ['4.0', '2.0', '2.0']],
      resultEn: 'Acceleration increases linearly with force and decreases inversely with mass (F = ma).',
      resultNe: 'बल बढाउँदा त्वरण बढ्ने र पिण्ड बढाउँदा घट्ने (F = ma) प्रमाणित भयो।',
      precautions: ['Ensure the horizontal track is smooth and level.', 'Avoid pulling the spring balance obliquely.'],
      viva: [
        { q: 'If force doubles and mass stays constant, what happens to acceleration?', a: 'Acceleration doubles.' }
      ]
    },
    {
      id: 'c9_machines', num: '9.6', grade: 'class9', subject: 'phys', marks: 25,
      engine: 'cdc', sceneType: 'machines',
      titleEn: 'Simple Machines (MA, VR & Efficiency of Pulley / Inclined Plane)',
      titleNe: 'सरल यन्त्र (पुली र ढल्केको फल्याकको MA, VR र दक्षता)',
      objectiveEn: 'Calculate Mechanical Advantage (MA), Velocity Ratio (VR), and Efficiency (η) of a pulley system and an inclined plane.',
      objectiveNe: 'पुली र ढल्केको फल्याकको MA, VR र दक्षता (η) गणना गर्ने।',
      apparatus: ['Fixed & movable pulley rig', 'Spring balance & load weight', 'Inclined plane ramp', 'Meter scale'],
      theoryEn: 'MA = Load / Effort. VR = Effort distance / Load distance (for inclined plane, VR = l / h; for pulley, VR = number of supporting rope segments). Efficiency η = (MA / VR) × 100%.',
      theoryNe: 'यान्त्रिक फाइदा MA = L/E, गति अनुपात VR = dE/dL, र दक्षता η = (MA/VR) × 100% हुन्छ।',
      equation: 'MA = L / E  |  VR = dE / dL  |  η = (MA / VR) × 100%',
      molecules: [],
      procedure: [
        { en: 'Assemble the pulley frame and load weight.', ne: 'पुली फ्रेम र भार (Load) जडान गर्नुहोस्।' },
        { en: 'Pull effort spring balance and record Load (L) and Effort (E).', ne: 'स्प्रिङ ब्यालेन्स तानेर भार र प्रयास रेकर्ड गर्नुहोस्।' },
        { en: 'Switch between Pulley and Inclined Plane to compare MA, VR, and Efficiency.', ne: 'पुली र ढल्केको फल्याक तुलना गरी दक्षता निकाल्नुहोस्।' }
      ],
      obsHeaders: ['Machine', 'Load (N)', 'Effort (N)', 'MA', 'VR', 'η (%)'],
      obsRows: [['Movable Pulley', '—', '—', '—', '2', '—'], ['Inclined Plane', '—', '—', '—', '—', '—']],
      resultEn: 'Efficiency is always less than 100% in real machines due to friction.',
      resultNe: 'घर्षणका कारण वास्तविक सरल यन्त्रको दक्षता सधैं १००% भन्दा कम हुन्छ।',
      precautions: ['Oil pulley axles gently and pull smoothly at constant speed.'],
      viva: [
        { q: 'Why can a practical machine never be 100% efficient?', a: 'Part of the input work is always lost overcoming friction and lifting moving parts.' }
      ]
    },
    {
      id: 'c9_waves', num: '9.7', grade: 'class9', subject: 'phys', marks: 25,
      engine: 'cdc', sceneType: 'waves',
      titleEn: 'Wave & Sound (Slinky Wave Speed & Reflection of Sound)',
      titleNe: 'तरङ्ग र ध्वनि (स्लिंकी स्प्रिङ र ध्वनि परावर्तन)',
      objectiveEn: 'Measure frequency and wavelength on a slinky spring (v = fλ) and demonstrate reflection of sound (∠i = ∠r).',
      objectiveNe: 'स्लिंकी स्प्रिङमा आवृत्ति र तरङ्ग लम्बाइ (v = fλ) नाप्ने र ध्वनि परावर्तन देखाउने।',
      apparatus: ['Long metal slinky spring', 'Stopwatch & meter scale', 'Two cardboard sound tubes', 'Metal reflecting plate & ticking clock'],
      theoryEn: 'All mechanical waves obey the wave equation v = f × λ. Longitudinal sound waves obey the laws of reflection from smooth hard barriers.',
      theoryNe: 'सबै यान्त्रिक तरङ्गले v = f × λ नियम पालना गर्दछन् र ध्वनि तरङ्ग कडा सतहबाट परावर्तित हुन्छ।',
      equation: 'v = f × λ  |  Echo distance d = (v × t) / 2',
      molecules: [],
      procedure: [
        { en: 'Stretch the slinky spring across the workbench.', ne: 'बेन्चमा स्लिंकी स्प्रिङ तन्काएर राख्नुहोस्।' },
        { en: 'Vary frequency f (Hz) and observe live transverse & longitudinal wave crests.', ne: 'आवृत्ति (f) बदलेर तरङ्गको लम्बाइ (λ) अवलोकन गर्नुहोस्।' },
        { en: 'Place the reflection tubes and adjust angle to hear the reflected sound loudly at ∠r = ∠i.', ne: 'परावर्तन नली मिलाएर ∠r = ∠i मा प्रष्ट ध्वनि सुन्नुहोस्।' }
      ],
      obsHeaders: ['Frequency f (Hz)', 'Wavelength λ (m)', 'Speed v = fλ (m/s)'],
      obsRows: [['1.0', '2.0', '2.0'], ['2.0', '1.0', '2.0'], ['4.0', '0.5', '2.0']],
      resultEn: 'Increasing frequency shortens wavelength at constant wave speed, and sound reflects at ∠i = ∠r.',
      resultNe: 'स्थिर गतिमा आवृत्ति बढाउँदा तरङ्ग लम्बाइ घट्छ र ध्वनि ∠i = ∠r मा परावर्तित हुन्छ।',
      precautions: ['Do not over-stretch or tangle the metal slinky spring.'],
      viva: [
        { q: 'What is the minimum distance required to hear a clear echo in air?', a: 'Approximately 17 meters (at 20°C, speed ≈ 340 m/s, persistence 0.1 s).' }
      ]
    },
    {
      id: 'c9_ohms', num: '9.8', grade: 'class9', subject: 'phys', marks: 25,
      engine: 'legacy', legacyId: 'ohms_law',
      titleEn: "Verification of Ohm's Law (Ammeter, Voltmeter & Rheostat)",
      titleNe: 'ओमको नियम प्रमाणित (V = I × R)',
      objectiveEn: "Verify Ohm's law (V = I × R) using a battery, constantan resistor, rheostat, ammeter, and voltmeter.",
      objectiveNe: 'एमिमिटर, भोल्टमिटर र रियोस्ट्याट प्रयोग गरी ओमको नियम (V = I × R) प्रमाणित गर्ने।',
      apparatus: ['DC battery bank', 'Constantan resistor (10 Ω)', 'Sliding rheostat', 'Analog ammeter (series)', 'Analog voltmeter (parallel)'],
      theoryEn: 'At constant temperature, current (I) through a metallic conductor is directly proportional to potential difference (V) across its ends: V = I × R.',
      theoryNe: 'स्थिर तापक्रममा कुनै चालकबाट बग्ने करेन्ट (I) भोल्टेज (V) सँग समानुपाती हुन्छ: V = I × R।',
      equation: 'V = I × R  |  R = V / I = constant',
      molecules: [],
      procedure: [
        { en: 'Pick DC battery, resistor, and rheostat from the rack.', ne: 'ब्याट्री, प्रतिरोधक र रियोस्ट्याट र्याकबाट छान्नुहोस्।' },
        { en: 'Connect Ammeter in series and Voltmeter in parallel.', ne: 'एमिमिटर श्रेणीक्रममा र भोल्टमिटर समानान्तरमा जोड्नुहोस्।' },
        { en: 'Adjust voltage slider and check V / I remains constant (~10 Ω).', ne: 'भोल्टेज स्लाइडर सारेर V / I स्थिर (१० Ω) भएको जाँच्नुहोस्।' }
      ],
      obsHeaders: ['V (Volts)', 'I (Amps)', 'R = V/I (Ω)'],
      obsRows: [['2.0', '0.20', '10.0'], ['5.0', '0.50', '10.0'], ['10.0', '1.00', '10.0']],
      resultEn: 'The ratio V / I remained constant at 10 Ω, verifying Ohm’s law.',
      resultNe: 'V / I को अनुपात १० Ω स्थिर रहेकाले ओमको नियम प्रमाणित भयो।',
      precautions: ['Connect ammeter strictly in series and voltmeter in parallel.', 'Keep current low to prevent heating the resistor wire.'],
      viva: [
        { q: 'Why must an ammeter have low resistance?', a: 'So it does not noticeably reduce the current flowing in the circuit.' }
      ]
    },
    {
      id: 'c9_reactions', num: '9.9', grade: 'class9', subject: 'chem', marks: 25,
      engine: 'cdc', sceneType: 'reactions',
      titleEn: 'Chemical Reactions (Combination, Decomposition, Displacement & Neutralization)',
      titleNe: 'रासायनिक प्रतिक्रियाका प्रकार (संयोजन, वियोजन, विस्थापन, उदासीनीकरण)',
      objectiveEn: 'Perform and classify combination, decomposition, single displacement, and neutralization reactions.',
      objectiveNe: 'संयोजन, वियोजन, विस्थापन र उदासीनीकरण प्रतिक्रियाहरू प्रदर्शन गरी वर्गीकरण गर्ने।',
      apparatus: ['4 Test tubes & rack', 'Mg ribbon / tongs', 'H₂O₂ + MnO₂ catalyst', 'Fe nail + CuSO₄ solution', 'HCl + NaOH + phenolphthalein'],
      theoryEn: '1) Combination: 2Mg + O₂ → 2MgO (bright white flame). 2) Decomposition: 2H₂O₂ → 2H₂O + O₂↑. 3) Displacement: Fe + CuSO₄ (blue) → FeSO₄ (pale green) + Cu↓. 4) Neutralization: HCl + NaOH → NaCl + H₂O + heat.',
      theoryNe: 'संयोजन (2Mg+O₂→2MgO), वियोजन (2H₂O₂→2H₂O+O₂), विस्थापन (Fe+CuSO₄→FeSO₄+Cu), र उदासीनीकरण (HCl+NaOH→NaCl+H₂O)।',
      equation: 'Fe + CuSO₄(blue) → FeSO₄(green) + Cu↓  |  HCl + NaOH → NaCl + H₂O',
      molecules: ['hydrogen_peroxide', 'water', 'phenolphthalein'],
      procedure: [
        { en: 'Burn Magnesium ribbon carefully to observe Combination (bright white light).', ne: 'म्याग्नेसियम रिबन बालेर संयोजन प्रतिक्रिया हेर्नुहोस्।' },
        { en: 'Decompose H₂O₂ with MnO₂ to watch vigorous O₂ bubbling.', ne: 'H₂O₂ मा MnO₂ हाली अक्सिजन फोका हेर्नुहोस्।' },
        { en: 'Drop an iron nail into blue CuSO₄ to observe pale green color shift and reddish Cu coating.', ne: 'नीलो CuSO₄ मा फलामको किला डुबाई रङ परिवर्तन हेर्नुहोस्।' },
        { en: 'Mix HCl + NaOH with phenolphthalein to show Neutralization.', ne: 'HCl र NaOH मिसाएर उदासीनीकरण देखाउनुहोस्।' }
      ],
      obsHeaders: ['Reaction Type', 'Reactants', 'Observation'],
      obsRows: [['Combination', 'Mg + O₂', 'Dazzling white flame, white ash'], ['Decomposition', 'H₂O₂ (MnO₂)', 'Rapid O₂ gas bubbles'], ['Displacement', 'Fe + CuSO₄', 'Blue → Pale green, brown Cu'], ['Neutralization', 'HCl + NaOH', 'Pink → Colorless, warm']],
      resultEn: 'All four fundamental chemical reaction types were performed and distinguished.',
      resultNe: 'रासायनिक प्रतिक्रियाका चारै मुख्य प्रकारहरू सफलतापूर्वक परीक्षण गरियो।',
      precautions: ['Do not stare directly at burning magnesium ribbon.', 'Wear goggles when handling acids/bases.'],
      viva: [
        { q: 'Why does blue CuSO₄ turn pale green with an iron nail?', a: 'Iron is more reactive than copper and displaces it to form green FeSO₄.' }
      ]
    },
    {
      id: 'c9_gases_metals', num: '9.10', grade: 'class9', subject: 'chem', marks: 25,
      engine: 'cdc', sceneType: 'h2_o2_metals',
      titleEn: 'Hydrogen & Oxygen Gas Prep + Metals vs. Non-Metals',
      titleNe: 'हाइड्रोजन र अक्सिजन ग्यास तयारी तथा धातु/अधातु',
      objectiveEn: 'Prepare H₂ (Zn + dil. HCl) and O₂ (H₂O₂ + MnO₂) gases, run pop/glowing-splint tests, and compare metals vs non-metals.',
      objectiveNe: 'हाइड्रोजन र अक्सिजन ग्यास तयार पारी परीक्षण गर्ने र धातु तथा अधातुका गुण तुलना गर्ने।',
      apparatus: ['Conical flask & delivery tube', 'Zinc granules + dil. HCl', 'H₂O₂ + MnO₂', 'Gas jars & wooden splint', 'Copper, Iron, Sulphur, Carbon samples'],
      theoryEn: 'H₂ preparation: Zn + 2HCl → ZnCl₂ + H₂↑ (burns with a "pop" sound). O₂ preparation: 2H₂O₂ —(MnO₂)→ 2H₂O + O₂↑ (rekindles a glowing splint). Metals are lustrous, malleable, and conductive; non-metals are dull, brittle, and insulating.',
      theoryNe: 'Zn + 2HCl → ZnCl₂ + H₂↑ (पप आवाजसहित बल्छ)। 2H₂O₂ → 2H₂O + O₂↑ (बलिरहेको झिल्को जगाउँछ)। धातु चम्किला र सुचालक हुन्छन्।',
      equation: 'Zn + 2HCl → ZnCl₂ + H₂↑  |  2H₂O₂ —(MnO₂)→ 2H₂O + O₂↑',
      molecules: ['hydrogen_peroxide', 'water'],
      procedure: [
        { en: 'Add Zinc granules and dil. HCl to prepare Hydrogen gas.', ne: 'जस्ताको दाना र पातलो HCl मिसाई हाइड्रोजन बनाउनुहोस्।' },
        { en: 'Bring a burning splint near H₂ jar and hear the "pop" sound.', ne: 'H₂ जारमा बलिरहेको सिन्का लाँदा पप आवाज सुन्नुहोस्।' },
        { en: 'Decompose H₂O₂ over MnO₂ to collect Oxygen gas and rekindle a glowing splint.', ne: 'H₂O₂ बाट अक्सिजन बनाई झिल्को सिन्का पुन: बाल्नुहोस्।' },
        { en: 'Compare lustre and conductivity of Copper/Iron vs Sulphur/Carbon.', ne: 'तामा/फलाम र गन्धक/कार्बनको चमक र सुचालकता तुलना गर्नुहोस्।' }
      ],
      obsHeaders: ['Test', 'Expected Result'],
      obsRows: [['H₂ + Burning splint', 'Burns with "pop" sound'], ['O₂ + Glowing splint', 'Rekindles brightly'], ['Metals (Cu, Fe)', 'Lustrous, malleable, conductive'], ['Non-metals (S, C)', 'Dull, brittle, insulating']],
      resultEn: 'Both H₂ and O₂ gases were prepared and verified; physical differences between metals and non-metals were documented.',
      resultNe: 'हाइड्रोजन र अक्सिजन ग्यास पहिचान गरियो र धातु-अधातुका गुण तुलना गरियो।',
      precautions: ['Keep flames away from the H₂ generator flask until pure gas escapes.', 'Handle MnO₂ and dilute HCl carefully.'],
      viva: [
        { q: 'What is the role of MnO₂ in preparing oxygen from H₂O₂?', a: 'It acts as a positive catalyst that speeds up decomposition without being consumed.' }
      ]
    },

    // ═══════════════════════════════════════════════════════════════════════
    // CLASS 10 (SEE) SCIENCE & TECHNOLOGY PRACTICALS (10 Practicals · 25 Marks)
    // ═══════════════════════════════════════════════════════════════════════
    {
      id: 'c10_dna_genetics', num: '10.1', grade: 'class10', subject: 'bio', marks: 25,
      engine: 'cdc', sceneType: 'dna',
      titleEn: 'DNA Double Helix Model & Human Traits Survey',
      titleNe: 'DNA डबल हेलिक्स मोडेल र वंशानुगत गुण सर्वेक्षण',
      objectiveEn: 'Build and explore a 3D DNA double helix model showing base-pairing (A–T, G–C) and survey dominant vs recessive class traits.',
      objectiveNe: 'DNA को ३D मोडेल (A-T, G-C जोडा) बनाउने र कक्षामा प्रबल/लुप्त गुणको सर्वेक्षण गर्ने।',
      apparatus: ['3D DNA base-pair kit (A, T, G, C)', 'Sugar-phosphate backbone rails', 'Class traits tally chart (tongue rolling, earlobe)'],
      theoryEn: 'DNA carries genetic instructions in a right-handed double helix (Watson & Crick). Adenine pairs with Thymine via 2 hydrogen bonds (A=T), and Guanine pairs with Cytosine via 3 hydrogen bonds (G≡C). Dominant traits (e.g., tongue rolling, free earlobe) express when at least one dominant allele is present.',
      theoryNe: 'DNA मा एडिनिन सधैं थाइमिनसँग (A=T) र ग्वानिन सधैं साइटोसिनसँग (G≡C) जोडिन्छ। प्रबल गुण एकमात्र प्रबल एलिल हुँदा पनि देखिन्छ।',
      equation: 'Base Pairing:  A = T  (2 H-bonds)  |  G ≡ C  (3 H-bonds)',
      molecules: ['glucose'],
      procedure: [
        { en: 'Assemble the twin sugar-phosphate helical backbones.', ne: 'सुगर-फस्फेटको दोहोरो स्प्रिङ संरचना बनाउनुहोस्।' },
        { en: 'Insert complementary base-pair rungs: A–T (red/yellow) and G–C (blue/green).', ne: 'A–T र G–C जोडी रंगीन डन्डीहरू राख्नुहोस्।' },
        { en: 'Rotate the 3D helix and tally dominant vs recessive traits in the interactive survey.', ne: 'DNA मोडेल घुमाएर प्रबल र लुप्त गुणको प्रतिशत निकाल्नुहोस्।' }
      ],
      obsHeaders: ['Trait', 'Dominant', 'Recessive'],
      obsRows: [['Tongue Rolling', 'Roller (R_)', 'Non-roller (rr)'], ['Earlobe', 'Free (E_)', 'Attached (ee)'], ['Thumb', 'Straight', 'Hitchhiker']],
      resultEn: 'Complementary DNA base-pairing and dominant/recessive inheritance ratios were demonstrated.',
      resultNe: 'DNA को आधार जोडी र प्रबल/लुप्त वंशाणुगत गुणहरूको अनुपात अध्ययन गरियो।',
      precautions: ['Follow complementary pairing strictly (never pair A with C or G with T).'],
      viva: [
        { q: 'How many hydrogen bonds join G and C?', a: 'Three hydrogen bonds (G≡C).' }
      ]
    },
    {
      id: 'c10_transpiration', num: '10.2', grade: 'class10', subject: 'bio', marks: 25,
      engine: 'cdc', sceneType: 'transpiration_flower',
      titleEn: 'Plant Transpiration (Bell Jar) & Flower Dissection',
      titleNe: 'उत्स्वेदन (बेल जार) र फूलको प्रजनन अंग अध्ययन',
      objectiveEn: 'Demonstrate transpiration using a bell jar/polythene bag and dissect a bisexual flower to identify sepals, petals, stamen, and pistil.',
      objectiveNe: 'बेल जारबाट बिरुवाको उत्स्वेदन देखाउने र फूलको केशर/स्त्रीकेशर भागहरू अध्ययन गर्ने।',
      apparatus: ['Potted leafy plant', 'Transparent bell jar / polythene bag', 'Bisexual flower (Hibiscus / Mustard)', 'Forceps & hand lens'],
      theoryEn: 'Transpiration is the loss of water vapor from aerial plant parts (mainly through stomata). Condensed droplets inside a sealed bell jar confirm water release. A typical bisexual flower has calyx (sepals), corolla (petals), androecium (anther + filament), and gynoecium (stigma + style + ovary).',
      theoryNe: 'स्टोमेटाबाट बाफको रूपमा पानी बाहिरिनु उत्स्वेदन हो। पूर्ण फूलमा बाह्यदल, दल, भाले प्रजनन अंग (पुंकेसर) र पोथी प्रजनन अंग (स्त्रीकेसर) हुन्छन्।',
      equation: 'Transpiration: Liquid H₂O (xylem) → H₂O vapor (stomata)',
      molecules: ['water'],
      procedure: [
        { en: 'Cover the potted leafy plant with a dry glass bell jar and expose to sunlight.', ne: 'गमलाको बिरुवालाई सुख्खा बेल जारले छोपेर घाममा राख्नुहोस्।' },
        { en: 'Observe water droplets condensing on the inner glass wall.', ne: 'जारको भित्री भित्तामा पानीका थोपा जमेको हेर्नुहोस्।' },
        { en: 'Switch to the Flower Dissection view and separate sepals, petals, stamen, and pistil.', ne: 'फूलका बाह्यदल, दल, पुंकेसर र स्त्रीकेसर छुट्याएर हेर्नुहोस्।' }
      ],
      obsHeaders: ['Floral Whorl', 'Parts', 'Function'],
      obsRows: [['Calyx', 'Sepals', 'Protects bud'], ['Corolla', 'Petals', 'Attracts pollinators'], ['Androecium', 'Anther + Filament', 'Produces pollen'], ['Gynoecium', 'Stigma + Style + Ovary', 'Produces ovules/seeds']],
      resultEn: 'Condensed moisture confirmed transpiration; all four floral whorls of a bisexual flower were identified.',
      resultNe: 'पानीका थोपाले उत्स्वेदन प्रमाणित गर्‍यो र फूलका चारै अंग पहिचान गरियो।',
      precautions: ['Cover the pot soil with plastic so evaporation from soil does not interfere.'],
      viva: [
        { q: 'Which structure becomes the fruit after fertilization?', a: 'The ovary develops into the fruit and ovules become seeds.' }
      ]
    },
    {
      id: 'c10_archimedes', num: '10.3', grade: 'class10', subject: 'phys', marks: 25,
      engine: 'legacy', legacyId: 'archimedes',
      titleEn: "Archimedes' Principle & Law of Flotation",
      titleNe: 'आर्किमिडिजको सिद्धान्त र प्लवनको नियम',
      objectiveEn: "Verify Archimedes' principle (Upthrust = Weight of displaced liquid) using a spring balance, Eureka can, and measuring cylinder.",
      objectiveNe: 'युरेका क्यान र स्प्रिङ ब्यालेन्सबाट आर्किमिडिजको सिद्धान्त र प्लवन नियम प्रमाणित गर्ने।',
      apparatus: ['Retort stand & spring balance', 'Eureka overflow can', 'Measuring beaker', 'Solid brass cylinder'],
      theoryEn: 'A body immersed in a fluid experiences an upward buoyant force equal to the weight of the fluid displaced: U = W_air − W_liquid = V · ρ · g.',
      theoryNe: 'कुनै वस्तुलाई तरलमा डुबाउँदा लाग्ने उध्र्वचाप त्यसले विस्थापित गरेको तरलको तौल बराबर हुन्छ: U = W_air − W_water।',
      equation: 'U = W_air − W_water = V · ρ · g',
      molecules: ['water'],
      procedure: [
        { en: 'Hang the spring balance, place Eureka can filled to the spout, and position the measuring beaker.', ne: 'स्प्रिङ ब्यालेन्स, युरेका क्यान र नाप्ने भाँडो राख्नुहोस्।' },
        { en: 'Record brass cylinder weight in air (W₁).', ne: 'हावामा वस्तुको तौल (W₁) नाप्नुहोस्।' },
        { en: 'Submerge completely and verify loss in weight equals displaced water weight.', ne: 'पानीमा डुबाई घटेको तौल र विस्थापित पानी बराबर भएको जाँच्नुहोस्।' }
      ],
      obsHeaders: ['Measurement', 'Value'],
      obsRows: [['Weight in air (W₁)', '3.5 N'], ['Weight in water (W₂)', '—'], ['Upthrust (W₁ − W₂)', '—'], ['Displaced Water', '—']],
      resultEn: 'Loss in weight equaled the weight of water displaced, verifying Archimedes’ principle.',
      resultNe: 'घटेको तौल विस्थापित पानीको तौल बराबर भएकाले आर्किमिडिजको सिद्धान्त प्रमाणित भयो।',
      precautions: ['Fill the Eureka can until water just stops dripping from the spout before submerging.'],
      viva: [
        { q: 'Why does a heavy steel ship float while a nail sinks?', a: 'The hollow ship shape displaces a massive volume of water whose upthrust balances the ship’s weight.' }
      ]
    },
    {
      id: 'c10_specific_heat', num: '10.4', grade: 'class10', subject: 'phys', marks: 25,
      engine: 'cdc', sceneType: 'specific_heat',
      titleEn: 'Specific Heat Capacity (Method of Mixtures)',
      titleNe: 'विशिष्ट ताप धारण क्षमता (मिश्रणको विधि)',
      objectiveEn: 'Determine the specific heat capacity of a solid metal block using the method of mixtures (heat lost = heat gained).',
      objectiveNe: 'मिश्रणको विधि (हराएको ताप = पाएको ताप) बाट ठोस धातुको विशिष्ट ताप धारण क्षमता निकाल्ने।',
      apparatus: ['Insulated calorimeter + stirrer', 'Thermometer', 'Hot metal block (Cu / Al / Fe)', 'Cold water & balance'],
      theoryEn: 'Assuming negligible heat loss to surroundings: m_solid · s_solid · (T_hot − T_mix) = (m_water · s_water + m_cal · s_cal) · (T_mix − T_cold).',
      theoryNe: 'उष्मा सन्तुलन: तातो ठोसले गुमाएको ताप = चिसो पानी र क्यालोरीमिटरले लिएको ताप।',
      equation: 'm₁ · s₁ · (T₁ − T_m) = m₂ · s₂ · (T_m − T₂)',
      molecules: ['water'],
      procedure: [
        { en: 'Place the calorimeter containing measured cold water (T₂).', ne: 'चिसो पानी (T₂) भएको क्यालोरीमिटर राख्नुहोस्।' },
        { en: 'Select metal (Copper, Iron, or Aluminium) and hot temperature T₁.', ne: 'धातु र प्रारम्भिक तापक्रम (T₁) छान्नुहोस्।' },
        { en: 'Drop the hot block into water, stir gently, and read equilibrium temperature T_m.', ne: 'तातो धातु पानीमा खसालेर सन्तुलित तापक्रम (T_m) पढ्नुहोस्।' }
      ],
      obsHeaders: ['Metal', 's (J/kg·°C)'],
      obsRows: [['Copper', '385'], ['Iron', '450'], ['Aluminium', '900'], ['Water', '4200']],
      resultEn: 'Specific heat capacity was calculated closely matching standard reference values.',
      resultNe: 'गणना गरिएको विशिष्ट ताप धारण क्षमता मानक मानसँग मेल खायो।',
      precautions: ['Transfer the hot solid swiftly to minimize cooling loss.', 'Stir gently and cover the calorimeter lid.'],
      viva: [
        { q: 'Why is water used as a coolant in car radiators?', a: 'Water has a very high specific heat capacity (4200 J/kg·°C), so it absorbs large heat with small temperature rise.' }
      ]
    },
    {
      id: 'c10_lenses', num: '10.5', grade: 'class10', subject: 'phys', marks: 25,
      engine: 'cdc', sceneType: 'lenses',
      titleEn: 'Convex Lens Focal Length & Ray Diagrams',
      titleNe: 'उत्तल लेन्सको फोकस दूरी र किरण रेखाचित्र',
      objectiveEn: 'Find the focal length (f) of a convex lens using the distant object method and verify image formation for different object distances.',
      objectiveNe: 'टाढाको वस्तुको विधिले उत्तल लेन्सको फोकस दूरी (f) निकाली विभिन्न दूरीका आकृति हेर्ने।',
      apparatus: ['Convex lens on stand (f = 15 cm)', 'White screen', 'Optical bench / meter scale', 'Candle / luminous arrow object'],
      theoryEn: 'Parallel rays from a distant object converge at the principal focus F on the screen: 1/f = 1/u + 1/v. Moving the object closer shifts the image: real inverted (u > f) to magnified virtual erect (u < f).',
      theoryNe: 'टाढाको वस्तुबाट आउने समानान्तर किरण फोकस दूरी (f) मा जम्मा हुन्छन्: 1/f = 1/u + 1/v।',
      equation: '1/f = 1/u + 1/v  |  Power P = 1 / f (in metres, Dioptre)',
      molecules: [],
      procedure: [
        { en: 'Mount the convex lens and white screen along the optical bench.', ne: 'अप्टिकल बेन्चमा उत्तल लेन्स र सेतो पर्दा राख्नुहोस्।' },
        { en: 'Slide the screen to focus distant rays and measure focal length f.', ne: 'पर्दा सारेर स्पष्ट आकृति बन्ने फोकस दूरी (f) नाप्नुहोस्।' },
        { en: 'Vary object distance u from beyond 2F to inside F and verify live ray diagrams.', ne: 'वस्तुको दूरी (u) बदलेर बन्ने आकृतिको प्रकृति हेर्नुहोस्।' }
      ],
      obsHeaders: ['Object Position', 'Image Type', 'Size'],
      obsRows: [['At ∞', 'Real, inverted (at F)', 'Point / diminished'], ['At 2F', 'Real, inverted (at 2F)', 'Same size'], ['Between F & 2F', 'Real, inverted (beyond 2F)', 'Magnified'], ['Inside F', 'Virtual, erect', 'Magnified']],
      resultEn: 'Focal length f = 15 cm (Power ≈ +6.67 D) and lens formula were verified.',
      resultNe: 'उत्तल लेन्सको फोकस दूरी १५ से.मि. (पावर +६.६७ D) प्रमाणित भयो।',
      precautions: ['Align optical center, object, and screen center on the same horizontal axis.'],
      viva: [
        { q: 'What is the power of a convex lens with f = 20 cm?', a: 'P = 1 / 0.20 m = +5 Dioptres (+5 D).' }
      ]
    },
    {
      id: 'c10_emi', num: '10.6', grade: 'class10', subject: 'phys', marks: 25,
      engine: 'cdc', sceneType: 'emi',
      titleEn: 'Electromagnetic Induction & House Wiring Model',
      titleNe: 'विद्युत चुम्बकीय प्रेरण र घरायसी वायरिङ',
      objectiveEn: "Demonstrate Faraday's law of electromagnetic induction using a coil, bar magnet, and galvanometer, and explore safe parallel domestic wiring.",
      objectiveNe: 'क्वाइल, बार चुम्बक र ग्याल्भानोमिटरबाट विद्युत चुम्बकीय प्रेरण र घरायसी वायरिङ अध्ययन गर्ने।',
      apparatus: ['Insulated copper coil (solenoid)', 'Strong bar magnet (N/S)', 'Center-zero galvanometer', 'House wiring board (Live, Neutral, Earth, Fuse, Switches)'],
      theoryEn: 'Changing magnetic flux through a coil induces an EMF (Faraday’s Law: ε = −N·dΦ/dt). Pushing N-pole in deflects the galvanometer one way; pulling out reverses deflection; stationary magnet induces zero current. Safe home wiring uses parallel circuits with a fuse on the Live wire and Earth wire on metallic bodies.',
      theoryNe: 'क्वाइलभित्र चुम्बकीय फ्लक्स बदल्दा विद्युत धारा (EMF) उत्पन्न हुन्छ। घरायसी वायरिङमा लाइभ तारमा फ्युज र सबै उपकरण समानान्तर राखिन्छ।',
      equation: 'ε = −N · (ΔΦ / Δt)',
      molecules: [],
      procedure: [
        { en: 'Connect the solenoid coil ends to the center-zero galvanometer.', ne: 'क्वाइलका दुई छेउ ग्याल्भानोमिटरमा जोड्नुहोस्।' },
        { en: 'Plunge the bar magnet IN and OUT — watch needle deflection flip direction.', ne: 'चुम्बक भित्र र बाहिर सार्दा सुई विपरीत घुमेको हेर्नुहोस्।' },
        { en: 'Increase motion speed / coil turns to verify higher induced EMF.', ne: 'गति वा मोड संख्या बढाउँदा धेरै करेन्ट उत्पन्न भएको हेर्नुहोस्।' },
        { en: 'Switch on the Domestic House Wiring preview (Live/Neutral/Earth/Fuse).', ne: 'घरायसी वायरिङमा लाइभ, न्युट्रल, अर्थ र फ्युज हेर्नुहोस्।' }
      ],
      obsHeaders: ['Magnet Action', 'Galvanometer Deflection'],
      obsRows: [['Pushed IN', 'Right (+ deflection)'], ['Stationary inside', 'Zero (no flux change)'], ['Pulled OUT', 'Left (− deflection)']],
      resultEn: 'Induced current occurs only during relative motion between magnet and coil.',
      resultNe: 'चुम्बक र क्वाइलबीच सापेक्षिक चाल हुँदा मात्र विद्युत प्रेरित हुने प्रमाणित भयो।',
      precautions: ['Never touch bare Live/Neutral wires in actual domestic mains.'],
      viva: [
        { q: 'On which wire must a safety fuse always be connected?', a: 'On the Live (Phase) wire.' }
      ]
    },
    {
      id: 'c10_periodic', num: '10.7', grade: 'class10', subject: 'chem', marks: 25,
      engine: 'cdc', sceneType: 'periodic',
      titleEn: '3D Modern Periodic Table (Metals, Non-Metals & Metalloids)',
      titleNe: '३D आधुनिक आवर्त तालिका (धातु, अधातु र उपधातु)',
      objectiveEn: 'Build and explore a 3D Modern Periodic Table grouping the first 36 elements into Metals, Non-Metals, and Metalloids.',
      objectiveNe: 'आधुनिक आवर्त तालिकाका तत्वहरूलाई धातु, अधातु र उपधातुमा वर्गीकरण गरी ३D मोडेल अध्ययन गर्ने।',
      apparatus: ['Interactive 3D periodic tile array (Periods 1–4)', 'Color-coded class filter buttons'],
      theoryEn: 'Modern Periodic Law (Moseley): Properties of elements are periodic functions of their atomic numbers. Metals sit left/center (electropositive, lustrous), metalloids sit along the zig-zag staircase (B, Si, Ge, As), and non-metals sit on the top right (electronegative).',
      theoryNe: 'आधुनिक आवर्त नियमअनुसार तत्वका गुणहरू परमाणु संख्याको आवर्ती फलन हुन्। देब्रे धातु, सीढीमा उपधातु र दाहिने अधातु पर्छन्।',
      equation: 'Atomic Number (Z) = Number of protons  |  Periods = Shells',
      molecules: ['carbon_dioxide', 'ammonia', 'water'],
      procedure: [
        { en: 'Load the 3D Modern Periodic Table array onto the lab bench.', ne: 'बेन्चमा ३D आधुनिक आवर्त तालिका राख्नुहोस्।' },
        { en: 'Highlight Metals, Metalloids, Non-Metals, and Noble Gases separately.', ne: 'धातु, उपधातु, अधातु र निष्क्रिय ग्यास फरक-फरक हाइलाइट गर्नुहोस्।' },
        { en: 'Observe atomic number height scaling across Groups 1–18.', ne: 'परमाणु संख्याअनुसार तत्वहरूको उचाइ र स्थान तुलना गर्नुहोस्।' }
      ],
      obsHeaders: ['Class', 'Examples', 'Valence Tendency'],
      obsRows: [['Metals', 'Na, Mg, Al, K, Ca, Fe', 'Lose e⁻ (cations)'], ['Metalloids', 'B, Si, Ge, As', 'Semiconductors'], ['Non-Metals', 'C, N, O, F, Cl, S', 'Gain/share e⁻']],
      resultEn: 'Element grouping and periodic trends across periods and groups were clearly visualized.',
      resultNe: 'आवर्त तालिकामा धातु, उपधातु र अधातुको स्थान स्पष्ट रूपमा अध्ययन गरियो।',
      precautions: ['Note that Hydrogen (Z=1) is a non-metal placed above Group 1 by electronic configuration.'],
      viva: [
        { q: 'Which elements are classified as metalloids in the first 20 elements?', a: 'Boron (B, Z=5) and Silicon (Si, Z=14).' }
      ]
    },
    {
      id: 'c10_rate', num: '10.8', grade: 'class10', subject: 'chem', marks: 25,
      engine: 'cdc', sceneType: 'rate',
      titleEn: 'Factors Affecting Rate of Chemical Reactions',
      titleNe: 'रासायनिक प्रतिक्रियाको गतिलाई असर गर्ने तत्वहरू',
      objectiveEn: 'Investigate how temperature, concentration, surface area, and catalysts change the rate of a chemical reaction.',
      objectiveNe: 'तापक्रम, सांद्रता, सतह क्षेत्रफल र उत्प्रेरकले प्रतिक्रियाको गतिमा पार्ने प्रभाव जाँच्ने।',
      apparatus: ['Reaction flask + gas syringe', 'Marble chips vs powder (CaCO₃)', 'Dil. HCl (varying M)', 'Water bath / heater', 'MnO₂ catalyst (for H₂O₂)'],
      theoryEn: 'According to Collision Theory, reactions accelerate when effective collisions per second increase—by raising temperature, concentration, exposed surface area (powder vs chips), or adding a catalyst that lowers activation energy.',
      theoryNe: 'तापक्रम, सांद्रता, सतह क्षेत्रफल (धुलो) र उत्प्रेरक बढाउँदा प्रभावी टक्कर बढेर प्रतिक्रिया छिटो हुन्छ।',
      equation: 'Rate ∝ [Reactants] · Surface Area · e^(−Ea/RT)',
      molecules: ['carbon_dioxide', 'hydrogen_peroxide'],
      procedure: [
        { en: 'Place the reaction flask and gas evolution meter on the bench.', ne: 'प्रतिक्रिया फ्लास्क र ग्यास मिटर बेन्चमा राख्नुहोस्।' },
        { en: 'Adjust Temperature, Concentration, Surface Area, and Catalyst toggle.', ne: 'तापक्रम, सांद्रता, धुलो/टुक्रा र उत्प्रेरक परिवर्तन गर्नुहोस्।' },
        { en: 'Watch bubble generation speed and live reaction rate index update.', ne: 'फोका निस्कने वेग र दर सूचकांक तुलना गर्नुहोस्।' }
      ],
      obsHeaders: ['Factor Increased', 'Effect on Reaction Rate'],
      obsRows: [['Temperature', 'Faster (higher kinetic energy)'], ['Concentration', 'Faster (more collisions)'], ['Surface Area (powder)', 'Faster (more exposed area)'], ['Positive Catalyst', 'Faster (lower Ea)']],
      resultEn: 'Higher temperature, concentration, finer powder, and positive catalysts all increase reaction rate.',
      resultNe: 'तापक्रम, सांद्रता, सतह क्षेत्रफल र उत्प्रेरक बढाउँदा प्रतिक्रियाको दर बढ्ने प्रमाणित भयो।',
      precautions: ['Keep other variables constant when testing one factor (fair test).'],
      viva: [
        { q: 'Why does powdered marble react faster with HCl than big chips?', a: 'Powder provides much greater surface area for acid collisions.' }
      ]
    },
    {
      id: 'c10_co2', num: '10.9a', grade: 'class10', subject: 'chem', marks: 25,
      engine: 'legacy', legacyId: 'co2_prep',
      titleEn: 'Laboratory Preparation of Carbon Dioxide Gas (CO₂)',
      titleNe: 'कार्बन डाइअक्साइड (CO₂) ग्यासको प्रयोगशाला तयारी',
      objectiveEn: 'Prepare CO₂ gas using calcium carbonate and dilute HCl, collect by upward displacement of air, and test with burning splinter & limewater.',
      objectiveNe: 'मार्बलका टुक्रा र पातलो HCl बाट CO₂ बनाई चुनपानी र बलिरहेको सिन्काले परीक्षण गर्ने।',
      apparatus: ["Woulfe's bottle", 'Thistle funnel', 'Delivery tube', 'Upright gas jar', 'CaCO₃ marble chips + dil. HCl', 'Lime water Ca(OH)₂'],
      theoryEn: 'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑. Collected by upward displacement of air (heavier than air: vapor density 22 vs 14.4). Turns limewater milky due to insoluble CaCO₃.',
      theoryNe: 'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑। हावाभन्दा भारी भएकाले सुल्टो जारमा जम्मा गरिन्छ र चुनपानी दुधिलो बनाउँछ।',
      equation: 'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑  |  Ca(OH)₂ + CO₂ → CaCO₃↓ + H₂O',
      molecules: ['carbon_dioxide', 'water'],
      procedure: [
        { en: "Pick Woulfe's bottle, thistle funnel, delivery tube, and upright gas jar.", ne: 'उल्फको बोतल, थिसल फनेल, डेलिभरी नली र सुल्टो जार राख्नुहोस्।' },
        { en: 'Add marble chips (CaCO₃) and dilute HCl.', ne: 'मार्बलका टुक्रा र पातलो HCl थप्नुहोस्।' },
        { en: 'Test gas jar with burning splinter (extinguishes) and limewater (turns milky).', ne: 'बलिरहेको सिन्का निभ्ने र चुनपानी दुधिलो हुने परीक्षण गर्नुहोस्।' }
      ],
      obsHeaders: ['Test', 'Observation'],
      obsRows: [['Burning splinter', 'Extinguishes immediately'], ['Limewater', 'Turns milky (CaCO₃)'], ['Moist blue litmus', 'Turns faint red (acidic)']],
      resultEn: 'CO₂ gas was prepared and confirmed by both combustion and limewater tests.',
      resultNe: 'CO₂ ग्यास तयार पारी बलिरहेको सिन्का र चुनपानीबाट प्रमाणित गरियो।',
      precautions: ['Keep the thistle funnel tip dipped below acid level so gas cannot escape upwards.'],
      viva: [
        { q: 'Why is dilute H₂SO₄ NOT used with marble chips?', a: 'It forms insoluble CaSO₄ coating that stops the reaction quickly.' }
      ]
    },
    {
      id: 'c10_nh3', num: '10.9b', grade: 'class10', subject: 'chem', marks: 25,
      engine: 'legacy', legacyId: 'nh3_prep',
      titleEn: 'Laboratory Preparation of Ammonia Gas (NH₃)',
      titleNe: 'एमोनिया (NH₃) ग्यासको प्रयोगशाला तयारी',
      objectiveEn: 'Prepare NH₃ gas by heating NH₄Cl and Ca(OH)₂ (2:1), collect by downward displacement of air, and test with moist red litmus & HCl rod.',
      objectiveNe: 'NH₄Cl र Ca(OH)₂ (२:१) तताई NH₃ बनाई उल्टो जारमा जम्मा गरी परीक्षण गर्ने।',
      apparatus: ['Retort stand & clamp', 'Hard glass test tube (slanted down)', 'NH₄Cl + Ca(OH)₂ (2:1)', 'Delivery tube & inverted gas jar', 'Bunsen burner', 'Moist red litmus & conc. HCl rod'],
      theoryEn: '2NH₄Cl + Ca(OH)₂ —(Heat)→ CaCl₂ + 2H₂O + 2NH₃↑. Collected by downward displacement of air because NH₃ is lighter than air (V.D. 8.5). Basic gas turns moist red litmus blue and gives dense white NH₄Cl fumes with HCl.',
      theoryNe: '2NH₄Cl + Ca(OH)₂ → CaCl₂ + 2H₂O + 2NH₃↑। हावाभन्दा हलुका भएकाले उल्टो जारमा जम्मा गरिन्छ।',
      equation: '2NH₄Cl + Ca(OH)₂ → CaCl₂ + 2H₂O + 2NH₃↑  |  NH₃ + HCl → NH₄Cl↑',
      molecules: ['ammonia', 'water'],
      procedure: [
        { en: 'Clamp the hard glass test tube slanted slightly downwards.', ne: 'कडा काँचको टेस्ट ट्युबलाई अलिकति तलतिर झुकाएर कस्नुहोस्।' },
        { en: 'Add solid NH₄Cl + Ca(OH)₂ (2:1) and heat gently with Bunsen burner.', ne: '२:१ मिश्रण राखी बर्नरले विस्तारै तताउनुहोस्।' },
        { en: 'Collect in inverted jar and test with moist red litmus (blue) & HCl rod (white fumes).', ne: 'उल्टो जारमा जम्मा गरी रातो लिटमस र HCl डन्डीले परीक्षण गर्नुहोस्।' }
      ],
      obsHeaders: ['Test', 'Observation'],
      obsRows: [['Moist red litmus', 'Turns blue (alkaline)'], ['Conc. HCl rod', 'Dense white fumes (NH₄Cl)'], ['Odor', 'Pungent']],
      resultEn: 'NH₃ gas was prepared, collected cleanly, and verified as alkaline.',
      resultNe: 'एमोनिया ग्यास तयार पारी क्षारीय गुण प्रमाणित गरियो।',
      precautions: ['Slant the tube slightly downwards so condensed water cannot run back and crack hot glass.'],
      viva: [
        { q: 'Why cannot NH₃ be collected over water?', a: 'Because ammonia is extremely soluble in water (forming NH₄OH).' }
      ]
    },
    {
      id: 'c10_hydrocarbons', num: '10.10', grade: 'class10', subject: 'chem', marks: 25,
      engine: 'cdc', sceneType: 'hydrocarbons',
      titleEn: 'Hydrocarbons (CH₄, C₂H₆, C₂H₄), Water Hardness & Soap Making',
      titleNe: 'हाइड्रोकार्बन, पानीको कडापन र साबुन बनाउने विधि',
      objectiveEn: 'Build 3D ball-and-stick models of Methane, Ethane & Ethene, test hard vs soft water lathering, and simulate saponification soap making.',
      objectiveNe: 'मिथेन, इथेन र इथिनका ३D मोडेल बनाउने, कडा/नरम पानी जाँच्ने र साबुन बनाउने प्रक्रिया हेर्ने।',
      apparatus: ['3D atomic ball-and-stick kit (C, H)', 'Soft vs Hard water tubes + soap solution', 'Vegetable oil (fat) + NaOH + NaCl (salting out)', 'Beaker & burner'],
      theoryEn: 'Alkanes (CₙH₂ₙ₊₂) have single C–C bonds (saturated: CH₄, C₂H₆); alkenes (CₙH₂ₙ) have a double C=C bond (unsaturated: C₂H₄). Hard water (Ca²⁺/Mg²⁺) forms scum instead of lather with soap. Saponification hydrolyzes fats with strong alkali (NaOH) to yield Soap (sodium stearate) + Glycerol.',
      theoryNe: 'अल्केनमा एकल बन्ध (CH₄, C₂H₆) र अल्किनमा दोहोरो बन्ध (C₂H₄) हुन्छ। तेल/बोसो र NaOH उमाल्दा साबुन (Sodium stearate) र ग्लिसरोल बन्छ।',
      equation: 'Fat/Oil + 3NaOH —(Heat)→ Soap (3 RCOONa) + Glycerol',
      molecules: ['methane', 'ethane', 'ethene', 'sodium_stearate', 'glycerol', 'palmitic_acid'],
      procedure: [
        { en: 'Inspect 3D ball-and-stick Methane (tetrahedral 109.5°), Ethane, and Ethene (planar C=C).', ne: 'मिथेन, इथेन र इथिनका ३D मोडेल स्विच गरी हेर्नुहोस्।' },
        { en: 'Shake soap solution in Soft vs Hard water tubes to compare lather vs scum.', ne: 'नरम र कडा पानीमा साबुनको फिँज र स्कम तुलना गर्नुहोस्।' },
        { en: 'Heat vegetable oil + NaOH, then add NaCl to salt out solid soap cake.', ne: 'तेल र NaOH तताई नुन हालेर साबुन छुट्याउनुहोस्।' }
      ],
      obsHeaders: ['Sample / Molecule', 'Key Feature'],
      obsRows: [['Methane (CH₄)', 'Saturated, tetrahedral 109.5°'], ['Ethene (C₂H₄)', 'Unsaturated, double C=C'], ['Hard Water + Soap', 'Scum precipitate, little lather'], ['Saponification', 'Soap + Glycerol']],
      resultEn: 'Hydrocarbon bonding, water hardness effect, and soap saponification were verified.',
      resultNe: 'हाइड्रोकार्बन बन्ध, पानीको कडापन र साबुन बन्ने प्रक्रिया प्रमाणित गरियो।',
      precautions: ['Handle concentrated NaOH carefully; wear eye protection and gloves during heating.'],
      viva: [
        { q: 'What is added during soap making to precipitate solid soap?', a: 'Common salt (NaCl) — called salting out.' }
      ]
    },

    // ═══════════════════════════════════════════════════════════════════════
    // BONUS ENRICHMENT 3D EXPLORERS (Preserved from original 3D Lab!)
    // ═══════════════════════════════════════════════════════════════════════
    {
      id: 'b_heart', num: 'B1', grade: 'bonus', subject: 'bio', marks: 0,
      engine: 'legacy', legacyId: 'human_heart',
      titleEn: '3D Beating Human Heart & Double Circulation',
      titleNe: '३D मानव मुटु र दोहोरो रक्तसञ्चार',
      objectiveEn: 'Explore the 4 chambers, valves, aorta, pulmonary trunk, and real-time cardiac output (CO = HR × SV).',
      objectiveNe: 'मुटुका चार कोठा, भल्भ, महाधमनी र रक्तसञ्चार (CO = HR × SV) को ३D अवलोकन गर्ने।',
      apparatus: ['3D Anatomical Heart Model', 'BPM & Stroke Volume controls'],
      theoryEn: 'The human heart pumps oxygenated blood via the left ventricle/aorta (systemic circuit) and deoxygenated blood via the right ventricle/pulmonary artery (pulmonary circuit). Cardiac Output = Heart Rate (BPM) × Stroke Volume (mL).',
      theoryNe: 'मानव मुटुले दोहोरो रक्तसञ्चार गर्छ। कार्डियाक आउटपुट = मुटुको धड्कन (BPM) × स्ट्रोक भोल्युम (mL)।',
      equation: 'CO = HR × SV  (e.g. 72 bpm × 70 mL ≈ 5.04 L/min)',
      molecules: [],
      procedure: [{ en: 'Highlight ventricles, aorta, and pulmonary vessels from the rack.', ne: 'र्याकबाट मुटुका भागहरू हाइलाइट गरी धड्कन अवलोकन गर्नुहोस्।' }],
      obsHeaders: ['Circuit', 'Chamber', 'Blood Type'],
      obsRows: [['Pulmonary', 'Right Ventricle', 'Deoxygenated'], ['Systemic', 'Left Ventricle', 'Oxygenated']],
      resultEn: 'Double circulation and cardiac output dynamics were observed in 3D.',
      resultNe: 'दोहोरो रक्तसञ्चार ३D मोडेलमा स्पष्ट अवलोकन गरियो।',
      precautions: ['Note that pulmonary artery carries deoxygenated blood while pulmonary vein carries oxygenated blood.'],
      viva: [{ q: 'Which heart chamber has the thickest muscular wall?', a: 'The left ventricle, because it pumps blood to the entire body.' }]
    },
    {
      id: 'b_digestive', num: 'B2', grade: 'bonus', subject: 'bio', marks: 0,
      engine: 'legacy', legacyId: 'digestive_system',
      titleEn: '3D Human Digestive System & Bolus Journey',
      titleNe: '३D मानव पाचन प्रणाली र भोजन यात्रा',
      objectiveEn: 'Trace mechanical and chemical digestion of a food bolus from the mouth through the stomach, small intestine, and large intestine.',
      objectiveNe: 'मुखबाट आमाशय र आन्द्रासम्म भोजनको पाचन यात्रा ३D मा अवलोकन गर्ने।',
      apparatus: ['3D Digestive System Model'],
      theoryEn: 'Amylase in saliva digests starch; pepsin + HCl in the stomach digest proteins; bile (liver) emulsifies fats; villi in the small intestine absorb digested nutrients; large intestine reabsorbs water.',
      theoryNe: 'र्‍यालमा एमाइलेज, आमाशयमा पेप्सिन र HCl, कलेजोको पित्त र सानो आन्द्रामा पोषक तत्व सोसिने प्रक्रिया हुन्छ।',
      equation: 'Starch → Maltose → Glucose  |  Protein → Amino acids',
      molecules: ['glucose', 'palmitic_acid'],
      procedure: [{ en: 'Step the food bolus through mouth, stomach, liver/pancreas, and intestines.', ne: 'भोजनलाई मुखदेखि आन्द्रासम्म चरणबद्ध रूपमा अघि बढाउनुहोस्।' }],
      obsHeaders: ['Organ', 'Key Secretion', 'Action'],
      obsRows: [['Mouth', 'Salivary amylase', 'Starch digestion'], ['Stomach', 'HCl + Pepsin', 'Protein digestion'], ['Small Intestine', 'Bile + Enzymes', 'Absorption']],
      resultEn: 'Complete alimentary canal digestion and absorption were mapped.',
      resultNe: 'पूर्ण पाचन मार्ग र अंगका कार्यहरू अध्ययन गरियो।',
      precautions: ['Bile contains no enzymes—it emulsifies fats physically.'],
      viva: [{ q: 'Where does most nutrient absorption occur?', a: 'In the villi of the small intestine.' }]
    },
    {
      id: 'b_blood', num: 'B3', grade: 'bonus', subject: 'bio', marks: 0,
      engine: 'legacy', legacyId: 'blood_testing',
      titleEn: 'ABO & Rh Blood Group Testing Lab',
      titleNe: 'ABO र Rh रगत समूह परीक्षण प्रयोगशाला',
      objectiveEn: 'Determine ABO and Rh blood type by mixing patient blood drops with Anti-A, Anti-B, and Anti-D antisera.',
      objectiveNe: 'एन्टी-ए, एन्टी-बी र एन्टी-डी प्रयोग गरी रगत समूह पहिचान गर्ने।',
      apparatus: ['3-well porcelain plate', 'Patient blood sample', 'Anti-A (blue), Anti-B (yellow), Anti-D (clear)', 'Toothpicks'],
      theoryEn: 'Clumping (agglutination) happens when RBC antigens bind corresponding antibodies: Anti-A agglutination → A; Anti-B → B; both → AB; neither → O. Anti-D agglutination → Rh positive (+).',
      theoryNe: 'रक्त कणमा रहेको एन्टिजेन र एन्टिबडी मिल्दा क्लम्पिङ (जम्ने) हुन्छ। Anti-D मा जमेमा Rh पोजिटिभ (+) हुन्छ।',
      equation: 'O− = Universal Donor  |  AB+ = Universal Recipient',
      molecules: [],
      procedure: [{ en: 'Dispense 3 drops of blood, add Anti-A, Anti-B, Anti-D, mix separately, and read agglutination.', ne: 'रगतका ३ थोपामा एन्टी-ए, बी, डी हाली घोलेर जमेको हेर्नुहोस्।' }],
      obsHeaders: ['Anti-A', 'Anti-B', 'Blood Group'],
      obsRows: [['Clump', 'Clear', 'A'], ['Clear', 'Clump', 'B'], ['Clump', 'Clump', 'AB'], ['Clear', 'Clear', 'O']],
      resultEn: 'ABO and Rh group identified accurately from agglutination patterns.',
      resultNe: 'जम्ने ढाँचाबाट सही रगत समूह पहिचान गरियो।',
      precautions: ['Use a fresh separate toothpick for every well to prevent false cross-clumping.'],
      viva: [{ q: 'Which blood group is the Universal Donor?', a: 'O negative (O−).' }]
    },
    {
      id: 'b_titration', num: 'B4', grade: 'bonus', subject: 'chem', marks: 0,
      engine: 'legacy', legacyId: 'titration',
      titleEn: 'Acid-Base Neutralization Titration (HCl + NaOH)',
      titleNe: 'अम्ल-क्षार टाइट्रेसन (HCl + NaOH)',
      objectiveEn: 'Determine equivalence point of dilute HCl titrated against 0.1 M NaOH using phenolphthalein indicator.',
      objectiveNe: 'फेनोल्फथेलिन सूचक प्रयोग गरी HCl र NaOH को उदासीनीकरण बिन्दु पत्ता लगाउने।',
      apparatus: ['50 mL burette + stand', '250 mL conical flask', '25 mL HCl', '0.1 M NaOH', 'Phenolphthalein'],
      theoryEn: 'At the equivalence point, moles of H⁺ equal moles of OH⁻ (N₁V₁ = N₂V₂), turning phenolphthalein pale permanent pink.',
      theoryNe: 'उदासीनीकरण बिन्दुमा N₁V₁ = N₂V₂ हुन्छ र घोल हल्का गुलाबी हुन्छ।',
      equation: 'HCl + NaOH → NaCl + H₂O  |  N₁V₁ = N₂V₂',
      molecules: ['phenolphthalein', 'water'],
      procedure: [{ en: 'Clamp burette with NaOH, add phenolphthalein to HCl flask, and titrate dropwise to pale pink endpoint.', ne: 'ब्युरेटबाट थोपाथोपा NaOH खसालेर हल्का गुलाबी रङ आउन्जेल मिलाउनुहोस्।' }],
      obsHeaders: ['Indicator', 'Acidic', 'Endpoint'],
      obsRows: [['Phenolphthalein', 'Colorless', 'Pale permanent pink']],
      resultEn: 'Neutralization endpoint was identified accurately using color shift.',
      resultNe: 'रङ परिवर्तनबाट सही उदासीनीकरण बिन्दु पत्ता लाग्यो।',
      precautions: ['Stop adding NaOH at the first faint persistent pink color.'],
      viva: [{ q: 'Why do we rinse the conical flask with distilled water, not acid?', a: 'Water does not change the exact number of moles of acid already pipetted into the flask.' }]
    },
    {
      id: 'b_prism', num: 'B5', grade: 'bonus', subject: 'phys', marks: 0,
      engine: 'legacy', legacyId: 'prism',
      titleEn: 'Triangular Prism Light Dispersion (VIBGYOR)',
      titleNe: 'काँचको प्रिज्मबाट प्रकाश विचलन (VIBGYOR)',
      objectiveEn: 'Observe white light splitting into the 7 spectrum colors (VIBGYOR) through a triangular glass prism.',
      objectiveNe: 'काँचको प्रिज्मबाट सेतो प्रकाश सात रङमा (VIBGYOR) विभाजित भएको हेर्ने।',
      apparatus: ['Ray box', 'Triangular flint glass prism', 'White projection screen'],
      theoryEn: 'Different wavelengths travel at slightly different speeds in glass (refraction index n varies). Violet bends most (shortest λ); Red bends least (longest λ).',
      theoryNe: 'काँचमा विभिन्न तरङ्ग लम्बाइको गति फरक हुने भएकाले बैजनी रङ धेरै र रातो रङ कम बाङ्गिन्छ।',
      equation: 'White Light → Violet, Indigo, Blue, Green, Yellow, Orange, Red',
      molecules: [],
      procedure: [{ en: 'Align ray box, glass prism, and screen; observe the VIBGYOR spectrum band.', ne: 'किरण बाकस, प्रिज्म र पर्दा मिलाई ७ रङको स्पेक्ट्रम हेर्नुहोस्।' }],
      obsHeaders: ['Color', 'Deviation'],
      obsRows: [['Red (~700 nm)', 'Least bent'], ['Violet (~400 nm)', 'Most bent']],
      resultEn: 'White light dispersed cleanly into seven distinct spectrum colors.',
      resultNe: 'सेतो प्रकाश सात रङको स्पेक्ट्रममा विभाजित भयो।',
      precautions: ['Place prism base flat and clean glass faces to reduce glare.'],
      viva: [{ q: 'Which color bends the most inside a prism?', a: 'Violet light.' }]
    }
  ];

  window.SNSS_PRACTICALS = P;
  window.SNSS_PRACTICAL_BY_ID = Object.fromEntries(P.map(x => [x.id, x]));
})();
