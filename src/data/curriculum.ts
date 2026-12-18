import type { DailyLessonSeed } from "@/types/ielts";

export const CURRICULUM_28_DAYS: DailyLessonSeed[] = [
  // ================= WEEK 1 =================
  {
    dayNumber: 1,
    weekNumber: 1,
    skill: "READING",
    title: "True / False / Not Given: Urban Microclimates",
    topic: "Environmental Architecture",
    targetMinutes: 12,
    content: {
      passageTitle: "Cooling the Concrete Canyon: Urban Microclimates",
      passageParagraphs: [
        "Rapid urbanisation over the past century has transformed natural landscapes into dense networks of asphalt, concrete, and glass. These materials absorb solar radiation throughout the day and release it slowly after sunset, creating what climatologists term the Urban Heat Island (UHI) effect. In major metropolitan centres, night-time temperatures can remain up to four degrees Celsius warmer than in surrounding rural areas.",
        "Historically, municipal planners relied on mechanical air conditioning to offset rising indoor temperatures. However, air-conditioning units expel waste heat directly into narrow streets, inadvertently intensifying outdoor warmth and increasing peak electricity demand. In response, contemporary architects have turned to passive cooling strategies inspired by vernacular desert architecture.",
        "One promising intervention is the integration of high-albedo 'cool roofs' coated with reflective pigments. Field trials in Athens and Los Angeles demonstrated that reflective surfaces can lower roof temperatures by more than twenty degrees Celsius. Yet researchers caution that cool roofs alone cannot solve street-level discomfort, especially in cities with tall buildings where shade and airflow matter more than surface reflectivity.",
        "Urban forestry offers a complementary solution. Street trees not only cast direct shade onto pavements but also cool the surrounding air through evapotranspiration. A 2021 study across twelve European cities found that doubling tree canopy cover reduced daytime pedestrian heat stress by nearly a third, although maintaining mature trees in compacted urban soil remains costly."
      ],
      questions: [
        {
          id: "d1-q1",
          type: "tfng",
          prompt: "Urban areas can experience night-time temperatures up to 4°C higher than nearby countryside.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          acceptedAnswers: ["TRUE"],
          explanation: "Paragraph 1 states night-time temperatures in major metropolitan centres 'can remain up to four degrees Celsius warmer than in surrounding rural areas.'"
        },
        {
          id: "d1-q2",
          type: "mcq",
          prompt: "Which statement about mechanical air conditioning is supported by paragraph 2?",
          options: [
            "A. It cools narrow streets efficiently.",
            "B. It releases waste heat into streets and raises peak electricity demand.",
            "C. It is cheaper to operate than passive cooling.",
            "D. It is no longer used in modern cities."
          ],
          acceptedAnswers: ["B"],
          explanation: "Paragraph 2 states that air-conditioning units 'expel waste heat directly into narrow streets' and increase 'peak electricity demand'."
        },
        {
          id: "d1-q3",
          type: "tfng",
          prompt: "Athens spent more money on cool roofs than Los Angeles did.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          acceptedAnswers: ["NOT GIVEN"],
          explanation: "Paragraph 3 mentions field trials in Athens and Los Angeles, but gives no information comparing their spending."
        },
        {
          id: "d1-q4",
          type: "fill",
          prompt: "According to a 2021 European study, doubling tree canopy cover cut daytime pedestrian heat stress by almost a ________.",
          acceptedAnswers: ["third", "1/3", "one third"],
          explanation: "Paragraph 4 states doubling tree canopy cover 'reduced daytime pedestrian heat stress by nearly a third.'"
        }
      ]
    }
  },
  {
    dayNumber: 2,
    weekNumber: 1,
    skill: "WRITING",
    title: "Task 1 Overview & Key Trends: Energy Mix",
    topic: "Renewable Energy Transition",
    targetMinutes: 15,
    content: {
      taskType: "TASK_1",
      prompt: "The table below shows the percentage of electricity generated from four sources in a European country between 2005 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      minWords: 150,
      dataTable: {
        headers: ["Energy Source", "2005 (%)", "2015 (%)", "2025 (%)"],
        rows: [
          ["Coal", "44", "28", "9"],
          ["Natural Gas", "31", "34", "27"],
          ["Wind & Solar", "7", "21", "46"],
          ["Nuclear", "18", "17", "18"]
        ]
      },
      tips: [
        "Write a clear 1-sentence paraphrase of the prompt for your introduction.",
        "Include an Overview paragraph highlighting the biggest shift (Wind & Solar surging while Coal collapsed; Nuclear stayed stable).",
        "Group data logically and use comparative language (e.g. 'more than sixfold', 'overtook', 'remained virtually unchanged')."
      ]
    }
  },
  {
    dayNumber: 3,
    weekNumber: 1,
    skill: "SPEAKING",
    title: "Part 1 Fluency: Daily Routines & Study Habits",
    topic: "Personal Routine",
    targetMinutes: 10,
    content: {
      part: 1,
      topicPrompt: "Answer three Part 1 questions about your daily routine and study habits. Aim for 3–4 natural sentences per question with specific examples.",
      bulletPoints: [
        "What part of the day do you find most productive for studying or working, and why?",
        "Has your daily routine changed much compared to two or three years ago?",
        "Do you prefer to plan your schedule in detail, or keep your days flexible?"
      ],
      prepSeconds: 10,
      speakSeconds: 90,
      usefulVocab: [
        "early bird / night owl",
        "block out time",
        "strike a balance",
        "stick to a schedule",
        "peak concentration"
      ]
    }
  },
  {
    dayNumber: 4,
    weekNumber: 1,
    skill: "READING",
    title: "Multiple Choice & Detail: Polynesians & Wayfinding",
    topic: "Anthropology & Navigation",
    targetMinutes: 13,
    content: {
      passageTitle: "Reading the Swells: Traditional Polynesian Wayfinding",
      passageParagraphs: [
        "Long before European mariners ventured beyond sight of land with magnetic compasses and sextants, Polynesian navigators crossed thousands of kilometres of open Pacific Ocean in double-hulled canoes. This non-instrument navigation system, known as wayfinding, relied on an encyclopaedic mental map of stars, ocean swells, wind patterns, and seabird behaviour.",
        "At night, wayfinders steered by a 'star compass', memorising the rising and setting points of over two hundred stars along the horizon. Because stars shift position as the night progresses, navigators constantly transferred their alignment from one rising star to the next. When cloud cover obscured the sky, they turned their attention downward to the rhythm of the ocean.",
        "Unlike wind-driven surface waves, deep-ocean swells are generated by distant weather systems and maintain a consistent direction for days. Experienced navigators could lie flat in the hull of a canoe and sense subtle pitch-and-roll motions caused by swells refracting around unseen islands up to fifty kilometres away.",
        "During the mid-twentieth century, some Western historians dismissed these voyages as accidental drifts caused by storms. However, the 1976 voyage of the reconstructed canoe Hokule'a from Hawai'i to Tahiti—completed without a single modern instrument—proved that deliberate two-way oceanic voyaging had been entirely possible."
      ],
      questions: [
        {
          id: "d4-q1",
          type: "mcq",
          prompt: "Why did wayfinders switch from one star to another during a night voyage?",
          options: [
            "A. Cloud cover frequently hid individual stars.",
            "B. Stars move across the sky as the night advances.",
            "C. Different stars indicated different ocean currents.",
            "D. Only two hundred stars were visible from the Pacific."
          ],
          acceptedAnswers: ["B"],
          explanation: "Paragraph 2 notes: 'Because stars shift position as the night progresses, navigators constantly transferred their alignment from one rising star to the next.'"
        },
        {
          id: "d4-q2",
          type: "tfng",
          prompt: "Surface waves caused by local winds are more reliable for long-term direction than deep-ocean swells.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          acceptedAnswers: ["FALSE"],
          explanation: "Paragraph 3 contrasts wind-driven surface waves with deep-ocean swells, noting that deep-ocean swells maintain a consistent direction for days."
        },
        {
          id: "d4-q3",
          type: "fill",
          prompt: "Navigators could detect swells bouncing off hidden islands from as far as ________ kilometres away.",
          acceptedAnswers: ["50", "fifty"],
          explanation: "Paragraph 3 states swells refracted around unseen islands 'up to fifty kilometres away.'"
        },
        {
          id: "d4-q4",
          type: "mcq",
          prompt: "What did the 1976 Hokule'a voyage demonstrate?",
          options: [
            "A. Double-hulled canoes were faster than European ships.",
            "B. Intentional non-instrument navigation across the Pacific was achievable.",
            "C. Early Polynesians used magnetic compasses made from stone.",
            "D. Storms were the primary reason islands were settled."
          ],
          acceptedAnswers: ["B"],
          explanation: "Paragraph 4 states the voyage 'proved that deliberate two-way oceanic voyaging had been entirely possible' without modern instruments."
        }
      ]
    }
  },
  {
    dayNumber: 5,
    weekNumber: 1,
    skill: "WRITING",
    title: "Task 2 Thesis & Body Paragraph: Remote Work",
    topic: "Work & Society",
    targetMinutes: 15,
    content: {
      taskType: "TASK_2",
      prompt: "Many companies now allow employees to work from home several days a week. Do the advantages of this development outweigh the disadvantages? Give reasons for your answer and include relevant examples.",
      minWords: 250,
      tips: [
        "Take a clear stance in the introduction ('While remote work can weaken spontaneous collaboration, its benefits for productivity and work-life balance far outweigh these drawbacks').",
        "Develop two focused body paragraphs: one weighing the main disadvantage/concession, one arguing your stronger advantage.",
        "Use concrete examples (e.g., reduced commuting emissions, asynchronous deep work vs. onboarding challenges for junior staff)."
      ]
    }
  },
  {
    dayNumber: 6,
    weekNumber: 1,
    skill: "SPEAKING",
    title: "Part 2 Long Turn: A Memorable Journey",
    topic: "Travel & Experience",
    targetMinutes: 12,
    content: {
      part: 2,
      topicPrompt: "Describe a memorable journey you made that taught you something new.",
      bulletPoints: [
        "where you went and how you travelled",
        "who you were with on the journey",
        "what unexpected thing happened along the way",
        "and explain what you learned from the experience."
      ],
      prepSeconds: 60,
      speakSeconds: 120,
      usefulVocab: [
        "off the beaten track",
        "silver lining",
        "eye-opening experience",
        "broaden my horizons",
        "take it in stride"
      ]
    }
  },
  {
    dayNumber: 7,
    weekNumber: 1,
    skill: "READING",
    title: "Sentence Completion & Inference: Bioplastics",
    topic: "Materials Science",
    targetMinutes: 13,
    content: {
      passageTitle: "The Promise and Limits of Bioplastics",
      passageParagraphs: [
        "Conventional plastics derived from fossil fuels persist in ecosystems for centuries, prompting widespread interest in plant-based alternatives known as bioplastics. Most commercial bioplastics, such as polylactic acid (PLA), are fermented from corn starch or sugarcane, offering a lower carbon footprint during production than petroleum-based polymers.",
        "However, environmental scientists warn that the label 'biodegradable' is frequently misunderstood by consumers. While PLA bottles can break down into harmless organic matter, they require temperatures above fifty-five degrees Celsius and specific microbial conditions found almost exclusively in industrial composting facilities. When discarded in domestic compost bins or oceans, PLA degrades nearly as slowly as conventional polyethylene.",
        "Furthermore, scaling up bioplastic production raises concerns about agricultural land use. Diverting staple crops toward packaging materials can compete with food production and drive deforestation if forests are cleared for new plantations. To avoid this trade-off, researchers are developing second-generation bioplastics from agricultural waste, such as rice husks and citrus peels.",
        "Ultimately, material scientists emphasise that no single polymer can solve plastic pollution alone. Without robust waste-sorting infrastructure and an overall reduction in single-use packaging, substituting one disposable material for another yields limited ecological benefit."
      ],
      questions: [
        {
          id: "d7-q1",
          type: "fill",
          prompt: "Most commercial bioplastics like PLA are produced by fermenting sugarcane or ________.",
          acceptedAnswers: ["corn starch", "cornstarch"],
          explanation: "Paragraph 1 states PLA is 'fermented from corn starch or sugarcane.'"
        },
        {
          id: "d7-q2",
          type: "tfng",
          prompt: "PLA plastic decomposes rapidly in ordinary home compost bins.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          acceptedAnswers: ["FALSE"],
          explanation: "Paragraph 2 explains that in domestic compost bins or oceans, 'PLA degrades nearly as slowly as conventional polyethylene.'"
        },
        {
          id: "d7-q3",
          type: "mcq",
          prompt: "Why are researchers exploring rice husks and citrus peels for bioplastics?",
          options: [
            "A. They decompose faster in seawater than PLA.",
            "B. They avoid competing with food crops for farmland.",
            "C. They are cheaper to transport than petroleum.",
            "D. They require lower temperatures in industrial facilities."
          ],
          acceptedAnswers: ["B"],
          explanation: "Paragraph 3 notes agricultural waste is used 'to avoid this trade-off' of competing with food production and driving deforestation."
        },
        {
          id: "d7-q4",
          type: "tfng",
          prompt: "Consumers are generally willing to pay higher prices for second-generation bioplastics.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          acceptedAnswers: ["NOT GIVEN"],
          explanation: "The passage does not mention consumer willingness to pay higher prices."
        }
      ]
    }
  },

  // ================= WEEK 2 =================
  {
    dayNumber: 8,
    weekNumber: 2,
    skill: "WRITING",
    title: "Task 1 Comparisons: University Library Usage",
    topic: "Higher Education",
    targetMinutes: 15,
    content: {
      taskType: "TASK_1",
      prompt: "The table compares the average weekly hours spent by undergraduate and postgraduate students on four library resources at a university in 2024. Summarise the main features and make comparisons.",
      minWords: 150,
      dataTable: {
        headers: ["Resource Type", "First-Year Undergraduates", "Final-Year Undergraduates", "Postgraduates"],
        rows: [
          ["Print Books", "2.5 hrs", "4.0 hrs", "3.2 hrs"],
          ["Online Journals", "1.8 hrs", "6.5 hrs", "11.4 hrs"],
          ["Quiet Study Rooms", "5.5 hrs", "7.2 hrs", "4.0 hrs"],
          ["Group Workspaces", "4.2 hrs", "3.8 hrs", "1.5 hrs"]
        ]
      },
      tips: [
        "Contrast the clear shift from physical/collaborative spaces (first-years) to digital research (postgraduates).",
        "Identify the highest single figure (11.4 hrs for postgraduates on online journals) and lowest (1.5 hrs for group workspaces).",
        "Avoid listing every number mechanically; group by student level or resource type."
      ]
    }
  },
  {
    dayNumber: 9,
    weekNumber: 2,
    skill: "SPEAKING",
    title: "Part 3 Discussion: Technology & Attention",
    topic: "Digital Society",
    targetMinutes: 12,
    content: {
      part: 3,
      topicPrompt: "Discuss abstract questions about how smartphones and short-form media affect attention and learning.",
      bulletPoints: [
        "Do you think smartphones have shortened people's attention spans, or simply changed how we process information?",
        "Should schools ban personal devices during class, or teach students how to manage them?",
        "How might workplace expectations around constant availability change in the next decade?"
      ],
      prepSeconds: 15,
      speakSeconds: 120,
      usefulVocab: [
        "double-edged sword",
        "cognitive overload",
        "deep focus",
        "self-regulation",
        "on the flip side"
      ]
    }
  },
  {
    dayNumber: 10,
    weekNumber: 2,
    skill: "READING",
    title: "Academic Argument & Tone: The Bilingual Brain",
    topic: "Neurolinguistics",
    targetMinutes: 13,
    content: {
      passageTitle: "Executive Control and the Bilingual Mind",
      passageParagraphs: [
        "For much of the early twentieth century, educators worried that raising children with two languages would cause linguistic confusion and delay academic progress. That view was overturned in 1962 when researchers in Montreal compared French-English bilinguals with monolingual peers and found that bilingual students outperformed monolinguals on both verbal and non-verbal reasoning tests.",
        "Modern neuroimaging has since revealed why. Even when a bilingual speaker is conversing exclusively in one language, both language systems remain active in the brain. To prevent interference, the brain's prefrontal cortex must continuously inhibit the non-target language—a mental workout that strengthens executive function, the suite of cognitive skills responsible for task switching and selective attention.",
        "More recently, however, cognitive psychologists have urged caution against overstating the 'bilingual advantage'. Large-scale meta-analyses published after 2015 found that while bilingualism consistently delays the onset of dementia symptoms by four to five years, performance differences on laboratory attention tasks among healthy young adults are often small or inconsistent.",
        "Rather than viewing bilingualism as a simple cognitive booster, linguists now emphasise its social and cultural benefits. Navigating multiple linguistic communities fosters perspective-taking—the ability to recognise that others hold different knowledge and viewpoints—which remains valuable regardless of laboratory reaction times."
      ],
      questions: [
        {
          id: "d10-q1",
          type: "tfng",
          prompt: "Before 1962, many educators believed bilingualism hindered children's academic development.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          acceptedAnswers: ["TRUE"],
          explanation: "Paragraph 1 states educators 'worried that raising children with two languages would cause linguistic confusion and delay academic progress.'"
        },
        {
          id: "d10-q2",
          type: "fill",
          prompt: "The ________ cortex helps bilingual speakers suppress the language they are not currently using.",
          acceptedAnswers: ["prefrontal"],
          explanation: "Paragraph 2 says 'the brain's prefrontal cortex must continuously inhibit the non-target language.'"
        },
        {
          id: "d10-q3",
          type: "mcq",
          prompt: "What did meta-analyses after 2015 conclude about healthy young bilingual adults?",
          options: [
            "A. They always score higher on laboratory attention tasks.",
            "B. Their advantage on lab attention tasks is often minor or variable.",
            "C. They are less likely to develop dementia than older bilinguals.",
            "D. They use only one language system during neuroimaging."
          ],
          acceptedAnswers: ["B"],
          explanation: "Paragraph 3 notes performance differences on lab attention tasks among healthy young adults 'are often small or inconsistent.'"
        },
        {
          id: "d10-q4",
          type: "tfng",
          prompt: "Bilingualism eliminates the risk of dementia in older adults.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          acceptedAnswers: ["FALSE"],
          explanation: "Paragraph 3 states bilingualism 'delays the onset of dementia symptoms by four to five years', not that it eliminates the risk."
        },
        {
          id: "d10-q5",
          type: "mcq",
          prompt: "According to the final paragraph, what social skill does navigating multiple languages encourage?",
          options: [
            "A. Faster reaction times in laboratory tests",
            "B. Understanding that other people hold different knowledge and viewpoints",
            "C. Eliminating interference in the prefrontal cortex",
            "D. Preventing age-related memory decline"
          ],
          acceptedAnswers: ["B"],
          explanation: "Paragraph 4 states navigating multiple linguistic communities 'fosters perspective-taking—the ability to recognise that others hold different knowledge and viewpoints.'"
        }
      ]
    }
  },
  {
    dayNumber: 11,
    weekNumber: 2,
    skill: "WRITING",
    title: "Task 2 Problem & Solution: Urban Congestion",
    topic: "Transport & Cities",
    targetMinutes: 15,
    content: {
      taskType: "TASK_2",
      prompt: "Traffic congestion is becoming a serious problem in many major cities. What are the main causes of this issue, and what measures can governments take to solve it?",
      minWords: 250,
      tips: [
        "Dedicate Body Paragraph 1 to 2 clear causes (e.g., inadequate public transit in outer suburbs, single-occupancy car commuting).",
        "Dedicate Body Paragraph 2 to 2 matching, practical solutions (e.g., congestion pricing paired with dedicated bus rapid transit).",
        "Avoid vague phrases like 'the government should do something'; specify the policy mechanism and its expected effect."
      ]
    }
  },
  {
    dayNumber: 12,
    weekNumber: 2,
    skill: "SPEAKING",
    title: "Part 1 Natural Expansion: Food & Cooking",
    topic: "Culture & Lifestyle",
    targetMinutes: 10,
    content: {
      part: 1,
      topicPrompt: "Respond naturally to three Part 1 questions about food, cooking, and eating habits.",
      bulletPoints: [
        "Do you enjoy cooking at home, or do you prefer eating out?",
        "Is there a traditional dish from your country that you think everyone should try?",
        "Have your eating habits changed since you were a child?"
      ],
      prepSeconds: 10,
      speakSeconds: 90,
      usefulVocab: [
        "comfort food",
        "from scratch",
        "acquire a taste for",
        "culinary heritage",
        "nutritional value"
      ]
    }
  },
  {
    dayNumber: 13,
    weekNumber: 2,
    skill: "READING",
    title: "Cause & Effect: Deep-Sea Hydrothermal Vents",
    topic: "Marine Biology",
    targetMinutes: 13,
    content: {
      passageTitle: "Life Without Sunlight: Hydrothermal Vent Ecosystems",
      passageParagraphs: [
        "Until 1977, biologists assumed that virtually all life on Earth depended ultimately on sunlight and photosynthesis. That assumption shattered when the submersible Alvin discovered towering mineral chimneys—known as hydrothermal vents—along the Galápagos Rift at a depth of 2,500 metres, surrounded by thriving colonies of giant tubeworms and blind shrimp.",
        "At these depths, cold seawater seeps through cracks in the ocean floor, is superheated by underlying magma, and erupts back into the abyss rich in hydrogen sulphide. Instead of plants, specialised bacteria form the base of the food web through chemosynthesis, converting toxic hydrogen sulphide into organic nutrients.",
        "Giant tubeworms (Riftia pachyptila), which lack both mouths and digestive tracts, survive through an extraordinary symbiosis. Inside a specialised organ called the trophosome, billions of chemosynthetic bacteria reside, nourished by oxygen and sulphide delivered via the worm's bright-red haemoglobin.",
        "Beyond rewriting biology textbooks, hydrothermal vents have attracted astrobiologists searching for extraterrestrial life. Because icy moons such as Europa and Enceladus harbour subsurface oceans warmed by tidal forces, similar chemosynthetic ecosystems could theoretically exist far beyond the Sun's habitable zone."
      ],
      questions: [
        {
          id: "d13-q1",
          type: "tfng",
          prompt: "Before 1977, scientists believed almost every ecosystem relied on solar energy.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          acceptedAnswers: ["TRUE"],
          explanation: "Paragraph 1 states biologists 'assumed that virtually all life on Earth depended ultimately on sunlight and photosynthesis.'"
        },
        {
          id: "d13-q2",
          type: "fill",
          prompt: "Vent bacteria produce organic nutrients using a chemical process called ________.",
          acceptedAnswers: ["chemosynthesis"],
          explanation: "Paragraph 2 identifies the process as 'chemosynthesis'."
        },
        {
          id: "d13-q3",
          type: "mcq",
          prompt: "How do giant tubeworms obtain nutrition without a mouth or stomach?",
          options: [
            "A. They absorb dissolved minerals directly through their skin.",
            "B. They host symbiotic bacteria inside an internal organ.",
            "C. They feed on blind shrimp near the mineral chimneys.",
            "D. They migrate to shallower sunlit waters to feed."
          ],
          acceptedAnswers: ["B"],
          explanation: "Paragraph 3 explains that billions of chemosynthetic bacteria reside inside the worm's trophosome."
        },
        {
          id: "d13-q4",
          type: "tfng",
          prompt: "Alvin was originally commissioned to search for life on Europa and Enceladus.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          acceptedAnswers: ["NOT GIVEN"],
          explanation: "The passage mentions Alvin exploring the Galápagos Rift and separately discusses Europa and Enceladus; it gives no information about Alvin's original commissioning purpose."
        },
        {
          id: "d13-q5",
          type: "fill",
          prompt: "In giant tubeworms, oxygen and sulphide are transported to internal bacteria by bright-red ________.",
          acceptedAnswers: ["haemoglobin", "hemoglobin"],
          explanation: "Paragraph 3 states bacteria are 'nourished by oxygen and sulphide delivered via the worm's bright-red haemoglobin.'"
        }
      ]
    }
  },
  {
    dayNumber: 14,
    weekNumber: 2,
    skill: "WRITING",
    title: "Task 1 Change Over Time: Public Transit Ridership",
    topic: "Urban Mobility",
    targetMinutes: 15,
    content: {
      taskType: "TASK_1",
      prompt: "The table shows annual passenger journeys (in millions) across three modes of public transport in a metropolitan area from 2018 to 2024. Summarise the main features and make comparisons.",
      minWords: 150,
      dataTable: {
        headers: ["Transport Mode", "2018 (M)", "2020 (M)", "2022 (M)", "2024 (M)"],
        rows: [
          ["Metro Rail", "420", "195", "340", "455"],
          ["City Buses", "310", "160", "235", "270"],
          ["Light Tram", "95", "55", "105", "140"]
        ]
      },
      tips: [
        "Highlight the sharp 2020 dip across all three modes followed by uneven recovery by 2024.",
        "Note that Metro Rail and Light Tram surpassed their 2018 baselines by 2024, whereas City Buses remained below 2018 levels.",
        "Use precise time-trend verbs: 'plummeted', 'rebounded', 'exceeded pre-pandemic figures'."
      ]
    }
  },

  // ================= WEEK 3 =================
  {
    dayNumber: 15,
    weekNumber: 3,
    skill: "SPEAKING",
    title: "Part 2 Long Turn: A Useful Skill You Learned",
    topic: "Personal Development",
    targetMinutes: 12,
    content: {
      part: 2,
      topicPrompt: "Describe a practical skill you learned outside of school or university.",
      bulletPoints: [
        "what the skill is and when you learned it",
        "how you went about learning it",
        "what difficulties you faced at the beginning",
        "and explain how this skill has been useful to you."
      ],
      prepSeconds: 60,
      speakSeconds: 120,
      usefulVocab: [
        "steep learning curve",
        "trial and error",
        "get the hang of",
        "pay dividends",
        "self-taught"
      ]
    }
  },
  {
    dayNumber: 16,
    weekNumber: 3,
    skill: "READING",
    title: "Vocabulary in Context: The Silk Road's Paper Revolution",
    topic: "World History",
    targetMinutes: 13,
    content: {
      passageTitle: "From Mulberry Bark to Baghdad: How Paper Transformed Knowledge",
      passageParagraphs: [
        "Before the invention of papermaking in China during the Han dynasty, scholars across Eurasia recorded texts on fragile papyrus, heavy clay tablets, or expensive animal parchment. Producing a single parchment manuscript could require the skins of an entire flock of sheep, restricting literacy and book ownership to wealthy elites and religious institutions.",
        "Chinese artisans discovered that macerated plant fibres—particularly mulberry bark, hemp, and old rags—could be suspended in water, lifted onto a fine bamboo screen, and dried into thin, durable sheets. For centuries, the craft remained largely within East Asia, until trade and diplomatic exchanges along the Silk Road carried papermakers westward into Central Asia in the eighth century.",
        "The arrival of paper mills in Samarkand and later Baghdad triggered an intellectual explosion during the Islamic Golden Age. Lighter than clay and vastly cheaper than parchment, paper enabled administrators to standardise tax records and allowed scholars to translate Greek, Persian, and Indian scientific treatises on an unprecedented scale.",
        "By the time papermaking reached medieval Europe via Islamic Spain and Italy in the twelfth century, it laid the indispensable foundation for the printing press. Without an abundant, affordable writing surface, Johannes Gutenberg's movable type would have remained a technical curiosity rather than a catalyst for mass literacy."
      ],
      questions: [
        {
          id: "d16-q1",
          type: "mcq",
          prompt: "Why did parchment limit the spread of books before paper arrived?",
          options: [
            "A. It decomposed quickly in humid climates.",
            "B. It required costly animal skins to produce.",
            "C. It could not hold ink from movable type.",
            "D. It was banned outside religious institutions."
          ],
          acceptedAnswers: ["B"],
          explanation: "Paragraph 1 explains that a single parchment manuscript could require 'the skins of an entire flock of sheep', restricting ownership to elites."
        },
        {
          id: "d16-q2",
          type: "mcq",
          prompt: "What does the word 'macerated' most nearly mean in paragraph 2?",
          options: [
            "A. Softened by soaking",
            "B. Dried in direct sunlight",
            "C. Dyed with plant ink",
            "D. Woven into tight cloth"
          ],
          acceptedAnswers: ["A"],
          explanation: "Macerated plant fibres are softened by soaking so they can be suspended in water and formed into sheets."
        },
        {
          id: "d16-q3",
          type: "fill",
          prompt: "After Samarkand, paper mills arrived in the city of ________ during the Islamic Golden Age.",
          acceptedAnswers: ["Baghdad"],
          explanation: "Paragraph 3 states that paper mills arrived in Samarkand and later Baghdad."
        },
        {
          id: "d16-q4",
          type: "tfng",
          prompt: "The author suggests Gutenberg's printing press depended on the availability of paper.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          acceptedAnswers: ["TRUE"],
          explanation: "Paragraph 4 states that without an abundant, affordable writing surface, Gutenberg's press 'would have remained a technical curiosity.'"
        },
        {
          id: "d16-q5",
          type: "tfng",
          prompt: "Papermaking knowledge travelled directly from Han dynasty China to medieval Italy without passing through Central Asia.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          acceptedAnswers: ["FALSE"],
          explanation: "Paragraph 2 and 3 trace papermaking westward into Central Asia (Samarkand and Baghdad) in the eighth century before reaching Europe via Islamic Spain and Italy in the twelfth century."
        },
        {
          id: "d16-q6",
          type: "tfng",
          prompt: "Paper mills in Baghdad were more profitable than those in Samarkand.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          acceptedAnswers: ["NOT GIVEN"],
          explanation: "Paragraph 3 mentions paper mills in Samarkand and Baghdad, but makes no comparison of their profitability."
        }
      ]
    }
  },
  {
    dayNumber: 17,
    weekNumber: 3,
    skill: "WRITING",
    title: "Task 2 Discussion: Public Funding for Arts vs Science",
    topic: "Government Spending",
    targetMinutes: 15,
    content: {
      taskType: "TASK_2",
      prompt: "Some people believe that governments should invest public money primarily in scientific research rather than the arts. Discuss both views and give your own opinion.",
      minWords: 260,
      tips: [
        "Give balanced treatment to both perspectives before stating your own reasoned position.",
        "For science: measurable economic returns, healthcare breakthroughs, climate mitigation.",
        "For the arts: cultural identity, social cohesion, mental well-being, and creative industries that also generate employment."
      ]
    }
  },
  {
    dayNumber: 18,
    weekNumber: 3,
    skill: "SPEAKING",
    title: "Part 3 Evaluation: Education & AI Tools",
    topic: "Future of Learning",
    targetMinutes: 12,
    content: {
      part: 3,
      topicPrompt: "Answer three Part 3 questions evaluating the role of artificial intelligence in universities and schools.",
      bulletPoints: [
        "How should universities redesign assessments now that AI tools can draft essays?",
        "Is there a risk that over-reliance on automated tools weakens critical thinking?",
        "Do you think human teachers will ever be replaced in core subjects?"
      ],
      prepSeconds: 15,
      speakSeconds: 120,
      usefulVocab: [
        "critical inquiry",
        "academic integrity",
        "formative assessment",
        "irreplaceable human empathy",
        "pedagogical shift"
      ]
    }
  },
  {
    dayNumber: 19,
    weekNumber: 3,
    skill: "READING",
    title: "Inference & Detail: Vertical Farming Economics",
    topic: "Sustainable Agriculture",
    targetMinutes: 13,
    content: {
      passageTitle: "Skyscraper Harvests: Evaluating Vertical Farming",
      passageParagraphs: [
        "Vertical farming—growing crops in stacked indoor layers under LED lighting—has been hailed as a solution to shrinking arable land and erratic weather. Because hydroponic and aeroponic systems recirculate nutrient-rich water, indoor farms can use up to ninety-five percent less water than conventional open-field agriculture while eliminating agricultural runoff.",
        "Proponents also point to supply-chain efficiency. Positioning farms inside repurposed warehouses near city centres allows leafy greens and herbs to reach supermarkets within hours of harvest, cutting refrigerated transport emissions and extending shelf life. Pest-free controlled environments further remove the need for chemical pesticides.",
        "Despite these environmental advantages, vertical farming faces a formidable economic hurdle: energy consumption. Replacing free sunlight with artificial lighting and climate-control systems requires vast amounts of electricity. Consequently, most commercial operations remain profitable only for fast-growing, high-margin crops such as basil, microgreens, and lettuce.",
        "Staple calorie crops like wheat, rice, and maize require far greater light intensity and physical space, making indoor cultivation economically unviable at current energy prices. Agricultural economists therefore view vertical farming not as a replacement for traditional farming, but as a targeted complement for urban fresh produce."
      ],
      questions: [
        {
          id: "d19-q1",
          type: "fill",
          prompt: "Recirculating water systems allow vertical farms to use up to ________ percent less water than open-field farms.",
          acceptedAnswers: ["95", "ninety-five"],
          explanation: "Paragraph 1 states indoor farms 'can use up to ninety-five percent less water than conventional open-field agriculture.'"
        },
        {
          id: "d19-q2",
          type: "tfng",
          prompt: "Vertical farms require heavy pesticide use to protect stacked crops from insects.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          acceptedAnswers: ["FALSE"],
          explanation: "Paragraph 2 says 'Pest-free controlled environments further remove the need for chemical pesticides.'"
        },
        {
          id: "d19-q3",
          type: "mcq",
          prompt: "Why are staple crops like wheat rarely grown in vertical farms?",
          options: [
            "A. Hydroponic nutrients damage grain roots.",
            "B. Consumers prefer field-grown wheat for bread.",
            "C. They demand too much light and space to be cost-effective.",
            "D. Urban warehouses lack the ceiling height for wheat."
          ],
          acceptedAnswers: ["C"],
          explanation: "Paragraph 4 states staple crops 'require far greater light intensity and physical space, making indoor cultivation economically unviable.'"
        },
        {
          id: "d19-q4",
          type: "tfng",
          prompt: "Economists expect vertical farms to completely replace rural agriculture within twenty years.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          acceptedAnswers: ["FALSE"],
          explanation: "Paragraph 4 concludes economists view vertical farming 'not as a replacement for traditional farming, but as a targeted complement.'"
        },
        {
          id: "d19-q5",
          type: "fill",
          prompt: "Leafy greens from vertical farms near city centres can reach supermarkets within ________ of harvest.",
          acceptedAnswers: ["hours"],
          explanation: "Paragraph 2 states that farms near city centres allow produce to 'reach supermarkets within hours of harvest.'"
        }
      ]
    }
  },
  {
    dayNumber: 20,
    weekNumber: 3,
    skill: "WRITING",
    title: "Task 1 Demographics: Age Distribution Shifts",
    topic: "Population Studies",
    targetMinutes: 15,
    content: {
      taskType: "TASK_1",
      prompt: "The table below shows the projected percentage of the population in three age groups in Japan, Brazil, and Nigeria in 2030 and 2050. Summarise the main features and make comparisons.",
      minWords: 160,
      dataTable: {
        headers: ["Country (Year)", "Under 18 (%)", "18–64 (%)", "65 and Over (%)"],
        rows: [
          ["Japan (2030)", "11", "58", "31"],
          ["Japan (2050)", "10", "52", "38"],
          ["Brazil (2030)", "23", "63", "14"],
          ["Brazil (2050)", "18", "59", "23"],
          ["Nigeria (2030)", "41", "55", "4"],
          ["Nigeria (2050)", "35", "59", "6"]
        ]
      },
      tips: [
        "Group by demographic trend: Japan's pronounced ageing, Brazil's rapid transition, and Nigeria's youthful profile.",
        "Avoid repeating 'percentage' in every sentence—vary with 'proportion', 'share', 'cohort', and 'accounted for'.",
        "Keep your overview focused on the two extremes (Japan's 65+ rising to 38% vs. Nigeria's under-18 remaining above a third)."
      ]
    }
  },
  {
    dayNumber: 21,
    weekNumber: 3,
    skill: "SPEAKING",
    title: "Part 1 Precision: Reading, News & Media",
    topic: "Information Habits",
    targetMinutes: 10,
    content: {
      part: 1,
      topicPrompt: "Answer three Part 1 questions about how you read and follow current events.",
      bulletPoints: [
        "How do you usually keep up with local and international news?",
        "Do you prefer reading long-form articles or watching short news clips?",
        "What kind of books or magazines do you enjoy reading in your free time?"
      ],
      prepSeconds: 10,
      speakSeconds: 90,
      usefulVocab: [
        "credible source",
        "skim the headlines",
        "in-depth analysis",
        "page-turner",
        "stay informed"
      ]
    }
  },

  // ================= WEEK 4 =================
  {
    dayNumber: 22,
    weekNumber: 4,
    skill: "READING",
    title: "Researcher Claims: Sleep & Memory Consolidation",
    topic: "Cognitive Neuroscience",
    targetMinutes: 14,
    content: {
      passageTitle: "The Night Shift: How Sleep Consolidates Human Memory",
      passageParagraphs: [
        "For decades, sleep was viewed by many productivity-obsessed societies as passive downtime. Neuroscience has dismantled that assumption, demonstrating that the sleeping brain is intensely active, sorting fragile daytime experiences into durable long-term memories.",
        "During slow-wave (deep) sleep, the hippocampus—a seahorse-shaped structure that temporarily stores new facts—replays neural firing patterns from waking hours. Coordinated electrical oscillations known as sleep spindles transfer these representations to the neocortex for permanent storage, freeing up hippocampal capacity for the next day's learning.",
        "Rapid Eye Movement (REM) sleep, which dominates the final hours before waking, plays a distinct role. Rather than merely archiving isolated facts, REM sleep integrates new information with existing knowledge networks, fostering creative problem-solving and emotional regulation. Participants in one Harvard study solved forty percent more insight puzzles after a full night's sleep including REM than after equivalent waking rest.",
        "Chronic sleep restriction below six hours per night disrupts both stages, disproportionately cutting into late-night REM periods. Even when sleep-deprived individuals feel adapted to fatigue, objective tests show steep declines in memory retention and decision-making accuracy."
      ],
      questions: [
        {
          id: "d22-q1",
          type: "fill",
          prompt: "Coordinated brain waves called sleep ________ help transfer memories from the hippocampus to the neocortex.",
          acceptedAnswers: ["spindles"],
          explanation: "Paragraph 2 refers to 'Coordinated electrical oscillations known as sleep spindles'."
        },
        {
          id: "d22-q2",
          type: "mcq",
          prompt: "What distinct function does REM sleep perform according to the passage?",
          options: [
            "A. It clears waste proteins from the hippocampus.",
            "B. It connects new memories with prior knowledge and aids creativity.",
            "C. It replaces slow-wave sleep when people are fatigued.",
            "D. It prevents the brain from replaying daytime experiences."
          ],
          acceptedAnswers: ["B"],
          explanation: "Paragraph 3 states REM sleep 'integrates new information with existing knowledge networks, fostering creative problem-solving'."
        },
        {
          id: "d22-q3",
          type: "tfng",
          prompt: "Participants solved 40% more insight puzzles after REM sleep alone than after slow-wave sleep alone.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          acceptedAnswers: ["NOT GIVEN"],
          explanation: "Paragraph 3 compares a full night's sleep including REM with equivalent waking rest; it does not compare REM sleep alone with slow-wave sleep alone."
        },
        {
          id: "d22-q4",
          type: "tfng",
          prompt: "People can feel adapted to a lack of sleep while their objective memory retention still declines.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          acceptedAnswers: ["TRUE"],
          explanation: "Paragraph 4 states that even when sleep-deprived individuals feel adapted, 'objective tests show steep declines in memory retention'."
        },
        {
          id: "d22-q5",
          type: "fill",
          prompt: "During slow-wave sleep, the ________ temporarily stores new facts before transferring them for long-term storage.",
          acceptedAnswers: ["hippocampus"],
          explanation: "Paragraph 2 describes the hippocampus as 'a seahorse-shaped structure that temporarily stores new facts'."
        },
        {
          id: "d22-q6",
          type: "tfng",
          prompt: "Sleeping fewer than six hours a night affects slow-wave sleep more severely than REM sleep.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          acceptedAnswers: ["FALSE"],
          explanation: "Paragraph 4 states chronic sleep restriction below six hours 'disrupts both stages, disproportionately cutting into late-night REM periods.'"
        }
      ]
    }
  },
  {
    dayNumber: 23,
    weekNumber: 4,
    skill: "WRITING",
    title: "Task 2 Opinion Essay: Plastic Packaging Bans",
    topic: "Environmental Policy",
    targetMinutes: 15,
    content: {
      taskType: "TASK_2",
      prompt: "Single-use plastic packaging should be completely banned by law, even if this increases the cost of everyday goods. To what extent do you agree or disagree?",
      minWords: 270,
      tips: [
        "Decide whether you strongly agree, strongly disagree, or hold a nuanced partial view (e.g., ban non-essential retail plastics while exempting sterile medical packaging).",
        "Address the 'even if this increases costs' clause directly—don't ignore the economic trade-off.",
        "Use cohesive devices that show concession and contrast ('Admittedly', 'Nevertheless', 'In the long run')."
      ]
    }
  },
  {
    dayNumber: 24,
    weekNumber: 4,
    skill: "SPEAKING",
    title: "Part 2 Long Turn: An Inspiring Building or Place",
    topic: "Architecture & Space",
    targetMinutes: 12,
    content: {
      part: 2,
      topicPrompt: "Describe a modern or historic building in your city or country that you find impressive.",
      bulletPoints: [
        "where the building is located and what it looks like",
        "what it is used for today",
        "when you first visited or saw it",
        "and explain why you find its design or history impressive."
      ],
      prepSeconds: 60,
      speakSeconds: 120,
      usefulVocab: [
        "architectural landmark",
        "blend of old and new",
        "natural light",
        "sense of scale",
        "stands the test of time"
      ]
    }
  },
  {
    dayNumber: 25,
    weekNumber: 4,
    skill: "READING",
    title: "Synthesis: Rewilding & Trophic Cascades",
    topic: "Ecology",
    targetMinutes: 14,
    content: {
      passageTitle: "Trophic Cascades: How Predators Reshape Landscapes",
      passageParagraphs: [
        "When grey wolves were reintroduced to Yellowstone National Park in 1995 after a seventy-year absence, ecologists expected the predators to reduce elk numbers. Few anticipated that wolves would also alter the physical geography of the park's riverbanks—a phenomenon known as a trophic cascade.",
        "In the absence of wolves, large elk herds had grazed freely along open valley floors, stripping young willow and aspen saplings before they could mature. Once wolves returned, elk not only declined in number but also changed their behaviour, avoiding narrow river valleys where ambush was likely. This 'ecology of fear' allowed streamside vegetation to regenerate rapidly.",
        "As willow thickets returned, beaver colonies multiplied, using the timber to construct dams that slowed river currents, created wetland habitats, and stabilised eroding banks. Songbird populations rebounded in the denser foliage, demonstrating how a single apex predator can trigger recovery across multiple levels of an ecosystem.",
        "Still, ecologists caution that Yellowstone's lessons do not apply uniformly everywhere. In human-dominated landscapes where livestock grazing and roads fragment habitats, reintroducing large predators requires careful compensation schemes and community consultation to prevent conflict with local farmers."
      ],
      questions: [
        {
          id: "d25-q1",
          type: "tfng",
          prompt: "Grey wolves had been absent from Yellowstone for roughly seven decades before 1995.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          acceptedAnswers: ["TRUE"],
          explanation: "Paragraph 1 states wolves were reintroduced in 1995 'after a seventy-year absence.'"
        },
        {
          id: "d25-q2",
          type: "mcq",
          prompt: "How did the return of wolves affect elk behaviour?",
          options: [
            "A. Elk migrated permanently outside the national park.",
            "B. Elk began avoiding narrow valleys where predators could ambush them.",
            "C. Elk switched from eating willow saplings to hunting beavers.",
            "D. Elk formed larger herds near riverbanks for protection."
          ],
          acceptedAnswers: ["B"],
          explanation: "Paragraph 2 explains elk 'avoiding narrow river valleys where ambush was likely.'"
        },
        {
          id: "d25-q3",
          type: "fill",
          prompt: "Regenerating willow trees supported growing ________ colonies, whose dams stabilised riverbanks.",
          acceptedAnswers: ["beaver"],
          explanation: "Paragraph 3 states 'beaver colonies multiplied, using the timber to construct dams'."
        },
        {
          id: "d25-q4",
          type: "tfng",
          prompt: "Yellowstone's wolf reintroduction was funded entirely by local farming associations.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          acceptedAnswers: ["NOT GIVEN"],
          explanation: "The passage mentions compensation schemes for farmers elsewhere, not who funded Yellowstone's 1995 project."
        },
        {
          id: "d25-q5",
          type: "mcq",
          prompt: "Why do ecologists warn against assuming Yellowstone's results apply everywhere?",
          options: [
            "A. Grey wolves cannot survive in warmer climates.",
            "B. Livestock grazing and roads in human-dominated areas can cause conflict.",
            "C. Beaver dams frequently flood nearby agricultural fields.",
            "D. Songbird populations only recover in national parks."
          ],
          acceptedAnswers: ["B"],
          explanation: "Paragraph 4 notes that in human-dominated landscapes 'where livestock grazing and roads fragment habitats, reintroducing large predators requires careful compensation schemes and community consultation to prevent conflict with local farmers.'"
        },
        {
          id: "d25-q6",
          type: "tfng",
          prompt: "Beaver dams in Yellowstone helped reduce erosion along riverbanks.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          acceptedAnswers: ["TRUE"],
          explanation: "Paragraph 3 states beaver dams 'slowed river currents, created wetland habitats, and stabilised eroding banks.'"
        }
      ]
    }
  },
  {
    dayNumber: 26,
    weekNumber: 4,
    skill: "WRITING",
    title: "Task 1 Synthesis: Museum Visitors & Revenue",
    topic: "Cultural Institutions",
    targetMinutes: 15,
    content: {
      taskType: "TASK_1",
      prompt: "The table compares annual visitor numbers and ticket revenue across four national museums in 2023. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      minWords: 170,
      dataTable: {
        headers: ["Museum", "Total Visitors (Millions)", "Free-Entry Share (%)", "Annual Ticket Revenue ($M)"],
        rows: [
          ["National History", "5.4", "100%", "0.0"],
          ["Modern Art Gallery", "3.8", "35%", "42.5"],
          ["Maritime Heritage", "1.9", "15%", "28.0"],
          ["Science & Space", "4.6", "40%", "49.2"]
        ]
      },
      tips: [
        "Explain the inverse relationship / contrast: National History drew the most visitors (5.4M) but zero ticket revenue due to 100% free entry.",
        "Highlight that Science & Space generated the highest revenue ($49.2M) despite having fewer visitors than National History.",
        "Calculate or note simple comparisons accurately without inventing reasons not in the data."
      ]
    }
  },
  {
    dayNumber: 27,
    weekNumber: 4,
    skill: "SPEAKING",
    title: "Part 3 Synthesis: Globalisation & Local Culture",
    topic: "Society & Identity",
    targetMinutes: 12,
    content: {
      part: 3,
      topicPrompt: "Answer three Part 3 questions on how globalisation affects local traditions, languages, and cityscapes.",
      bulletPoints: [
        "Why do many major cities around the world increasingly look similar to one another?",
        "Is the decline of regional dialects an inevitable consequence of global communication?",
        "How can young people stay connected to cultural traditions while embracing modern lifestyles?"
      ],
      prepSeconds: 15,
      speakSeconds: 120,
      usefulVocab: [
        "cultural homogenisation",
        "preserve heritage",
        "living tradition",
        "linguistic diversity",
        "strike a middle ground"
      ]
    }
  },
  {
    dayNumber: 28,
    weekNumber: 4,
    skill: "READING",
    title: "Mixed Practice: The Economics of Repair",
    topic: "Circular Economy",
    targetMinutes: 15,
    content: {
      passageTitle: "The Right to Repair: Extending the Lifespan of Electronics",
      passageParagraphs: [
        "Global electronic waste reached sixty-two million tonnes in 2022, making discarded smartphones, laptops, and appliances the fastest-growing municipal waste stream. A major driver of this surge is premature obsolescence: devices are frequently discarded not because they are beyond repair, but because manufacturers glue batteries in place, restrict spare parts, or withhold diagnostic manuals.",
        "In response, 'Right to Repair' coalitions in Europe and North America have lobbied for legislation requiring electronics companies to design modular products and supply replacement components for up to ten years. Supporters argue that extending the average lifespan of smartphones by just two years would cut their lifecycle carbon emissions by roughly a third.",
        "Manufacturers counter that strict repairability mandates could compromise device durability, water resistance, and cybersecurity. Some industry groups also warn that independent repair shops, lacking factory-grade calibration tools, might inadvertently damage sensitive components or void safety certifications.",
        "Nevertheless, early regulatory experiments suggest compromise is possible. France's mandatory 'repairability index'—a simple one-to-ten score printed on retail packaging—has nudged several laptop makers to replace proprietary screws with standard fasteners without sacrificing slim profiles or waterproof ratings."
      ],
      questions: [
        {
          id: "d28-q1",
          type: "fill",
          prompt: "In 2022, global electronic waste totalled ________ million tonnes.",
          acceptedAnswers: ["62", "sixty-two"],
          explanation: "Paragraph 1 states global electronic waste 'reached sixty-two million tonnes in 2022.'"
        },
        {
          id: "d28-q2",
          type: "tfng",
          prompt: "Most discarded electronics are thrown away because they are physically impossible to fix.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          acceptedAnswers: ["FALSE"],
          explanation: "Paragraph 1 explains devices are discarded 'not because they are beyond repair, but because manufacturers glue batteries in place, restrict spare parts, or withhold diagnostic manuals.'"
        },
        {
          id: "d28-q3",
          type: "mcq",
          prompt: "What concern do electronics manufacturers raise about Right to Repair laws?",
          options: [
            "A. Consumers will stop buying new laptops altogether.",
            "B. Repairability rules might reduce water resistance and security.",
            "C. Ten-year spare-part inventories will double retail prices.",
            "D. Independent shops will refuse to use diagnostic manuals."
          ],
          acceptedAnswers: ["B"],
          explanation: "Paragraph 3 states manufacturers 'counter that strict repairability mandates could compromise device durability, water resistance, and cybersecurity.'"
        },
        {
          id: "d28-q4",
          type: "tfng",
          prompt: "France's repairability index has encouraged some manufacturers to use standard screws.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          acceptedAnswers: ["TRUE"],
          explanation: "Paragraph 4 notes France's index 'has nudged several laptop makers to replace proprietary screws with standard fasteners'."
        },
        {
          id: "d28-q5",
          type: "fill",
          prompt: "Adding two years to the average lifespan of smartphones could reduce lifecycle carbon emissions by roughly a ________.",
          acceptedAnswers: ["third", "1/3", "one third"],
          explanation: "Paragraph 2 states extending smartphone lifespan by two years 'would cut their lifecycle carbon emissions by roughly a third.'"
        },
        {
          id: "d28-q6",
          type: "tfng",
          prompt: "Using standard fasteners forced laptop makers in France to abandon waterproof ratings.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          acceptedAnswers: ["FALSE"],
          explanation: "Paragraph 4 states laptop makers replaced proprietary screws 'without sacrificing slim profiles or waterproof ratings.'"
        }
      ]
    }
  }
];
