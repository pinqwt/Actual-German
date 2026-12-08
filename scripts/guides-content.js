/*
 * guides-content.js — plain-language buying/maintenance guides for German Expert (Sharjah).
 * Rendered by landing-pages.js into /guides/<slug>.html (+ /guides/ index) and linked from the
 * category, make and product pages. Content only, no I/O.
 *
 * Rules for editing: no invented prices, service intervals or brand promises. Where a figure
 * depends on the car, the text sends the reader to the owner's handbook or to us on WhatsApp.
 */
'use strict';

module.exports = [
  {
    slug: 'find-the-right-part-for-your-german-car',
    cats: ['engine'],
    title: 'How to Find the Right Part for Your German Car | German Expert Sharjah',
    desc: 'Three ways to get the exact spare part for a Mercedes, BMW, Audi, VW or Porsche: the chassis (VIN) number, the OE part number and a photo of the old part.',
    h1: 'How to Find the Right Part for Your German Car',
    lead: 'German cars often carry several versions of the same part inside one model range. Engine size, build date and options all change what fits. These three checks stop you buying the wrong one.',
    sections: [
      { h: '1. Start with the chassis (VIN) number',
        p: ['The 17-character VIN is printed on the registration card (mulkiya), at the base of the windscreen and on a plate in the door frame. It tells a parts counter the exact model, engine, gearbox and build date, which is what decides whether a brake disc or a sensor will fit.',
            'Send the VIN to us on WhatsApp together with the part you need and we will match the part number before you pay.'] },
      { h: '2. Use the OE part number when you have it',
        p: ['Most parts carry the manufacturer (OE) number on the part itself or on its box. Quality aftermarket makers list the OE numbers their parts replace, so the same number lets you compare genuine and OEM-quality options.',
            'On our product pages the number shown as the part number is the one to quote when you message us.'] },
      { h: '3. Send a photo of the old part',
        p: ['If the old part is already off the car, a clear photo of both sides and the markings is often enough. Take the picture next to a ruler or coin so the size is visible. A photo alone is a good second check, but the VIN stays the most reliable.'] },
      { h: 'Check left and right, front and rear',
        p: ['Many parts are side-specific or axle-specific: brake pads, control arms, headlights, shock absorbers. Say which side and axle you need when you ask, and replace brake and suspension parts as a pair across the axle.'] }
    ],
    faq: [
      ['Where is the VIN on a Mercedes, BMW or Audi?', 'On the registration card, at the bottom corner of the windscreen on the driver side, and on a sticker in the door frame. Many cars also have it under the bonnet.'],
      ['Can you find a part from a photo only?', 'Often yes for simple parts, but we recommend sending the VIN as well so we can confirm the fit before you buy.'],
      ['What if the part I bought does not fit?', 'Message us before fitting it and we will check the part number against your VIN.']
    ]
  },
  {
    slug: 'brake-pads-and-discs-when-to-replace',
    cats: ['brakes'],
    title: 'Brake Pads and Discs: When to Replace Them | German Expert Sharjah',
    desc: 'Warning signs that brake pads and discs on a German car need replacing, why they are changed per axle, and what to tell the parts counter.',
    h1: 'Brake Pads and Discs: When to Replace Them',
    lead: 'Brakes are a wear item. German cars are heavy and brake hard, so pads and discs are among the parts you will replace most often. Here is what to watch for.',
    sections: [
      { h: 'Signs the pads are worn',
        p: ['A high-pitched squeal when braking lightly is usually the wear indicator touching the disc. A dashboard brake-pad warning light on many Mercedes, BMW and Audi models means the wear sensor has been triggered. Grinding means the pad material is gone and metal is on metal, so stop driving and have it checked.'] },
      { h: 'Signs the discs need attention',
        p: ['A pulsing pedal or a shake through the steering wheel when braking from speed often points to a warped or unevenly worn disc. A deep lip on the outer edge or visible grooves also mean the disc is worn. Your workshop can measure the disc against the minimum thickness marked on it.'] },
      { h: 'Replace in axle sets',
        p: ['Pads are always changed in a pair per axle, left and right together, and discs are normally changed together with the pads on the same axle. Changing one side only leads to uneven braking.'] },
      { h: 'Sensors and fitting parts',
        p: ['Many German cars use a wear sensor lead and small clips or shims with each pad set. Ask for them when you order, because reusing old hardware shortens the life of new pads.'] },
      { h: 'What to tell us',
        p: ['Send the VIN, say front or rear, and mention whether the car has the standard or the sport/M/AMG brakes. These change the disc size, so they change the part.'] }
    ],
    faq: [
      ['Should I change pads and discs together?', 'Usually yes on the same axle, because a new pad on a worn disc wears unevenly. Your workshop can measure the disc and tell you if it can stay.'],
      ['Why do front and rear brakes wear at different rates?', 'The front brakes do most of the stopping, so front pads and discs normally wear faster than the rear.'],
      ['Can I fit brake parts myself?', 'Brakes are a safety system. We recommend a qualified workshop fits them.']
    ]
  },
  {
    slug: 'oil-and-air-filters-in-uae-dust-and-heat',
    cats: ['filters', 'oils-fluids'],
    title: 'Oil, Air and Cabin Filters in UAE Dust and Heat | German Expert Sharjah',
    desc: 'Why dust and heat in Sharjah mean checking the air filter and cabin filter more often, how to choose the right engine oil, and what to change at each service.',
    h1: 'Oil, Air and Cabin Filters in UAE Dust and Heat',
    lead: 'Fine sand and high temperatures are hard on filters and oil. The service schedule in your handbook is the starting point, but conditions in Sharjah mean it pays to check filters more often.',
    sections: [
      { h: 'Air filter',
        p: ['A clogged air filter makes the engine work harder and can raise fuel use. In dusty areas or after desert driving, have it looked at between services and replace it when it is dirty, not only when the schedule says so.'] },
      { h: 'Cabin (A/C) filter',
        p: ['The cabin filter cleans the air entering the car. When it is blocked, airflow from the vents drops and the A/C feels weaker. In summer this is one of the cheapest fixes for poor cooling.'] },
      { h: 'Oil filter and engine oil',
        p: ['Change the oil filter every time the oil is changed. For the oil itself, do not go by thickness alone: German makers publish approval codes (for example the MB-Approval, BMW Longlife and VW 50x.xx families) that are printed in the handbook and on the oil can. Match the code your car requires.',
            'Tell us the model, engine and year and we will recommend an oil and filter that meet it.'] },
      { h: 'Fuel filter',
        p: ['Not every car has a serviceable fuel filter. Where it is fitted, follow the maker interval and replace it if the engine hesitates or struggles to start.'] }
    ],
    faq: [
      ['How often should I change the air filter in Sharjah?', 'Follow your handbook as a minimum and inspect it more often in dusty conditions. A visibly dirty filter should be replaced.'],
      ['Can I use any engine oil?', 'No. Use the grade and approval code your car requires. Message us your model and year and we will match it.'],
      ['Do I change the oil filter every time?', 'Yes, together with the oil.']
    ]
  },
  {
    slug: 'cooling-system-and-ac-care-for-uae-summer',
    cats: ['cooling'],
    title: 'Cooling System and A/C Care for a UAE Summer | German Expert Sharjah',
    desc: 'How to keep a German car cool through a Sharjah summer: coolant, radiator, water pump, thermostat, expansion tank and A/C parts, and the warning signs to act on.',
    h1: 'Cooling System and A/C Care for a UAE Summer',
    lead: 'Summer temperatures put the cooling system and the A/C under the heaviest load of the year. A small leak or a weak part that went unnoticed in winter can leave you stranded in July.',
    sections: [
      { h: 'Warning signs to act on',
        p: ['A temperature gauge that climbs in traffic, a coolant warning message, a sweet smell after parking, white residue around hoses, or puddles under the engine all point to the cooling system. Pull over safely if the temperature is rising. Never open the cap on a hot engine.'] },
      { h: 'Parts that wear',
        p: ['On German cars the water pump, thermostat, expansion tank and plastic coolant pipes age with heat, and the plastic parts can become brittle or crack. Radiators can leak at the seams. These are all common replacement parts.'] },
      { h: 'Coolant',
        p: ['Use the coolant type your car specifies and do not mix types. Coolant should be replaced at the maker interval because its protection wears out even when the level looks fine.'] },
      { h: 'A/C that blows weak',
        p: ['Start with the cabin filter and a check for refrigerant leaks. Condensers, compressors and blower motors are replaced when they fail. Your workshop can test the system before parts are ordered.'] }
    ],
    faq: [
      ['Why does my car overheat only in traffic?', 'Low airflow at standstill depends on the cooling fan, so a weak fan, a blocked radiator or low coolant often shows up there first.'],
      ['Can I top up with water?', 'Water in an emergency to get to a workshop, yes, but the system should be corrected to the specified coolant mix afterwards.'],
      ['Do you stock A/C parts?', 'Message us your model and the symptom and we will check what is available.']
    ]
  },
  {
    slug: 'suspension-warning-signs-and-parts',
    cats: ['suspension'],
    title: 'Suspension Warning Signs and the Parts Behind Them | German Expert Sharjah',
    desc: 'Knocks over bumps, uneven tyre wear or a car that pulls to one side: how to tell which suspension part (shock absorber, control arm, tie rod, bush) needs replacing.',
    h1: 'Suspension Warning Signs and the Parts Behind Them',
    lead: 'The suspension keeps the tyres on the road and the car stable. When parts wear, the car tells you with noises, vibration and uneven tyre wear.',
    sections: [
      { h: 'Knocking or clunking over bumps',
        p: ['This usually points to worn stabiliser links, control arm bushes or shock absorber mounts. They are small, relatively cheap parts, but a worn one makes the rest wear faster.'] },
      { h: 'A floaty or bouncy ride',
        p: ['Shock absorbers lose damping with age. If the car keeps bouncing after a bump, or leans heavily in corners, the shocks are tired. Replace them in pairs on the same axle.'] },
      { h: 'Pulling to one side, vibration or uneven tyre wear',
        p: ['Worn tie rods, ball joints or control arms change the wheel angles. Tyres wear on one edge. After replacing steering or suspension parts, have the wheel alignment checked.'] },
      { h: 'Rubber parts age in the heat',
        p: ['Rubber bushes and mounts harden and crack faster in hot climates. Cracks you can see are a reason to replace the part even before it starts to knock.'] },
      { h: 'Ordering the right part',
        p: ['Suspension parts vary with model, engine, drive and whether the car has adaptive or sport suspension. Send us the VIN and the position (front or rear, left or right) so we can match the part.'] }
    ],
    faq: [
      ['Do I replace shocks in pairs?', 'Yes, on the same axle, so the car handles evenly.'],
      ['Do I need an alignment after new suspension parts?', 'Usually yes, for any part that affects the wheel angles. Ask your workshop.'],
      ['How do I know which side is worn?', 'A workshop can lift the car and check play in each joint. Tell us what they find and we will supply the part.']
    ]
  },
  {
    slug: 'genuine-oem-and-aftermarket-parts-explained',
    cats: [],
    title: 'Genuine, OEM and Aftermarket Parts Explained | German Expert Sharjah',
    desc: 'What the terms genuine, OEM-quality and aftermarket mean when you buy spare parts for a German car, and how to choose between them.',
    h1: 'Genuine, OEM and Aftermarket Parts Explained',
    lead: 'The same spare part can be offered under several labels. Knowing what each one means helps you compare quotes fairly.',
    sections: [
      { h: 'Genuine',
        p: ['A genuine part comes in the car maker packaging, for example in a Mercedes-Benz, BMW or Audi box, and is sold through the maker network.'] },
      { h: 'OEM / OE-supplier',
        p: ['Many parts are built by specialist companies that also supply the car makers. The same manufacturer may sell the part under its own brand, in its own box. These are often called OEM or OE-quality parts, and many workshops fit them as a matching alternative.'] },
      { h: 'Aftermarket',
        p: ['Aftermarket parts are made by other manufacturers to fit the same car. Quality ranges widely from reputable brands that meet the same standards to very cheap copies. Brand reputation, warranty and matching part numbers are the best guide.'] },
      { h: 'How to choose',
        p: ['For safety parts such as brakes and steering, choose a brand you trust. For wear items, an OEM-quality part is often a sensible balance. Tell us whether you want genuine or OEM-quality and we will quote the matching part number.'] }
    ],
    faq: [
      ['Are aftermarket parts safe?', 'Parts from reputable manufacturers that meet the specification are fine. Very cheap unbranded parts are a risk, especially for brakes and steering.'],
      ['Which brands do you carry?', 'Browse the catalogue for the brands in stock, or ask us on WhatsApp for a specific brand.'],
      ['Will an OEM part affect my warranty?', 'That depends on your warranty terms. Ask your car dealer.']
    ]
  }
];
