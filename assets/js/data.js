/*
 * All site content lives here. Edit this file to update the page.
 *
 * Project media entries (used for `cover` and inside `media`):
 *   { type: 'image',     src: 'assets/projects/foo.jpg', alt: '...' }
 *   { type: 'video',     src: 'assets/projects/foo.mp4', poster: 'assets/projects/foo.jpg' }
 *   { type: 'youtube',   id: 'VIDEO_ID' }
 *   { type: 'generated', scene: 'forecast' | 'mrsi' }   (code-drawn, see visuals.js)
 * A project may list `points` (bullets shown after its description).
 * Any entry may carry a `caption`; a `cover` may carry `zoom` (e.g. 1.2) to crop in on the tile
 * and `position` (e.g. 'top') to choose which part stays visible when the tile crops it.
 */
window.SITE = {
  profile: {
    name: 'Hassaan Farooq',
    eyebrow: 'PhD Research Associate · Universität der Bundeswehr München',
    tagline:
      'Computer vision researcher working on human-centric perception for aerial robots: ' +
      'human pose estimation, action recognition and human–drone visual communication.',
    photo: 'assets/img/profile.jpg',
    location: 'Munich, Germany',
    collab: 'Open to collaborations',   // shown under the tagline and in the footer
    links: [
      { label: 'GitHub', url: 'https://github.com/farooqhassaan' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/hassaanfarooq/' }
      // { label: 'Google Scholar', url: '' }
    ]
  },

  // Newest first. The first `experienceVisible` entries are shown, the rest sit behind a toggle.
  // `logo` replaces the text `badge`; entries without a logo file show the badge text.
  // `orgNote` adds a small aside after the organisation name.
  experienceVisible: 3,
  experience: [
    {
      badge: 'UniBw',
      logo: 'assets/img/logos/unibw.png',
      role: 'PhD Research Associate',
      org: 'Universität der Bundeswehr München · Institute of Flight Systems',
      date: 'Jul 2024 – Present · Munich, Germany',
      bullets: [
        'Advancing drones with computer vision research at the Institute of Flight Systems.',
        'FlyPose: Towards Robust Human Pose Estimation From Aerial Views (WACV 2026).',
        'Research focus: human-centric perception, human action recognition, human–drone visual communication.'
      ]
    },
    {
      badge: 'MRM',
      logo: 'assets/img/logos/mrm-mccann.png',
      role: 'Data Scientist',
      org: 'MRM McCann GmbH',
      date: 'Oct 2019 – Feb 2023 · Frankfurt, Germany',
      bullets: [
        'Worked with clients through the inception, design, implementation and optimisation stages of projects.',
        'Developed a gesture recognition model for real-time detection of unique signs from continuous video, allowing deaf users to access clients’ services.',
        'Built a system recommending car specifications from historical data for an online car configurator.',
        'Prototyped an application generating interactive stories from text prompts by fine-tuning a German BERT model on a custom dataset.',
        'Trained a pose-based action classification model to detect Spinal Muscular Atrophy in infants.'
      ]
    },
    {
      badge: 'Bonn',
      logo: 'assets/img/logos/bonn.png',
      role: 'Master’s Thesis',
      org: 'University of Bonn',
      date: 'Oct 2018 – Jul 2019 · Bonn, Germany',
      bullets: [
        'Topic: human pose prediction from a single image.',
        'Trained human pose estimation and prediction models capable of forecasting poses in upcoming timesteps.'
      ]
    },
    {
      badge: 'Bonn',
      logo: 'assets/img/logos/bonn.png',
      role: 'Research Assistant',
      org: 'University of Bonn',
      date: 'Nov 2017 – Sep 2018 · Bonn, Germany',
      bullets: [
        'Implemented action recognition using SVMs for DT features of human poses.',
        'Implemented and trained multi-person pose estimation using part affinity fields.'
      ]
    },
    {
      badge: 'HRF',
      logo: 'assets/img/logos/talentneuron.png',
      role: 'Software Engineer',
      org: 'HRForecast',
      orgNote: 'now part of TalentNeuron',
      date: 'Jan 2016 – Nov 2017 · Bremen, Germany',
      bullets: [
        'Developed a workforce analytics web application identifying trends in employee attrition, job postings and skills in demand.',
        'Led client projects: gathering requirements, defining tasks, managing a team and presenting results.',
        'Implemented data analytics modules and dashboards providing data-driven insights to HR leadership.',
        'Developed an Android application with data dashboards, on-device analysis and result export.'
      ]
    },
    {
      badge: 'JUB',
      logo: 'assets/img/logos/jacobs.png',
      role: 'Research Assistant',
      org: 'Jacobs University Bremen',
      date: 'Jun 2015 – Aug 2015 · Bremen, Germany',
      bullets: [
        'Implemented image processing tools and synchronous visualisation of MRSI images and the underlying numerical data.'
      ]
    },
    {
      badge: 'JUB',
      logo: 'assets/img/logos/jacobs.png',
      role: 'Bachelor’s Thesis',
      org: 'Jacobs University Bremen',
      date: 'Sep 2014 – May 2015 · Bremen, Germany',
      bullets: [
        'Topic: visual analysis of magnetic resonance spectroscopy imaging data.',
        'Implemented an interactive visualisation and analysis tool for multidimensional MRSI datasets.'
      ]
    }
  ],

  education: [
    {
      badge: 'Bonn',
      logo: 'assets/img/logos/bonn.png',
      role: 'University of Bonn',
      org: 'MSc Computer Science',
      date: 'Oct 2016 – Jul 2019 · Bonn, Germany',
      desc: 'Thesis: Human pose forecasting from a single image.'
    },
    {
      badge: 'JUB',
      logo: 'assets/img/logos/jacobs.png',
      role: 'Jacobs University Bremen',
      org: 'BSc Electrical Engineering and Computer Science',
      date: 'Aug 2012 – Jun 2015 · Bremen, Germany',
      desc: 'Thesis: Visual analysis of magnetic resonance spectroscopy imaging data.'
    }
  ],

  publications: [
    {
      title: 'FlyPose: Towards Robust Human Pose Estimation From Aerial Views',
      url: 'https://farooqhassaan.github.io/FlyPose/',   // where the title and thumbnail link to
      authors: ['Hassaan Farooq', 'Marvin Brenner', 'Peter Stütz'],
      venue: 'IEEE/CVF Winter Conference on Applications of Computer Vision (WACV), 2026',
      thumb: 'assets/projects/flypose.jpg',
      summary:
        'A lightweight top-down human pose estimation pipeline for aerial imagery, deployed onboard a quadrotor UAV, ' +
        'together with the FlyPose-104 dataset of manually annotated poses from difficult aerial perspectives.',
      links: [
        { label: 'Paper', url: 'https://openaccess.thecvf.com/content/WACV2026/papers/Farooq_FlyPose_Towards_Robust_Human_Pose_Estimation_From_Aerial_Views_WACV_2026_paper.pdf' },
        { label: 'Project page', url: 'https://farooqhassaan.github.io/FlyPose/' },
        { label: 'Code', url: 'https://github.com/farooqhassaan/FlyPose' },
        { label: 'Video', url: 'https://youtu.be/ryGP033J_Mo' }
      ],
      bibtex:
        '@InProceedings{Farooq_2026_WACV,\n' +
        '    author    = {Farooq, Hassaan and Brenner, Marvin and St\\"utz, Peter},\n' +
        '    title     = {FlyPose: Towards Robust Human Pose Estimation From Aerial Views},\n' +
        '    booktitle = {Proceedings of the IEEE/CVF Winter Conference on Applications of Computer Vision (WACV)},\n' +
        '    month     = {March},\n' +
        '    year      = {2026},\n' +
        '    pages     = {8617-8627}\n' +
        '}'
    }
  ],

  // Tiles are laid out three per row; when the count does not divide by three, the first ones are shown larger.
  projects: [
    {
      id: 'flypose',
      tag: 'UniBw · WACV 2026',
      title: 'FlyPose',
      summary: 'Real-time human pose estimation from a drone’s point of view.',
      description: [
        'FlyPose is a lightweight top-down human pose estimation pipeline for aerial imagery. Person detection (RT-DETR) and pose estimation (ViTPose) models were improved for the aerial perspective through multi-dataset training.',
        'It improves person detection by an average of 6.8 mAP across the Manipal-UAV, VisDrone, HIT-UAV and our own test sets, and 2D pose estimation by 16.3 mAP on UAV-Human. The pipeline runs at roughly 20 ms latency on a Jetson Orin AGX and was deployed onboard a quadrotor UAV in flight experiments.'
      ],
      cover: { type: 'video', src: 'assets/projects/flypose-wild-22s.mp4', poster: 'assets/projects/flypose-wild-22s.jpg' },
      media: [
        { type: 'video', src: 'assets/projects/flypose-full.mp4', poster: 'assets/projects/flypose.jpg' }
      ],
      links: [
        { label: 'Project page', url: 'https://farooqhassaan.github.io/FlyPose/' },
        { label: 'Code', url: 'https://github.com/farooqhassaan/FlyPose' },
        { label: 'Project video', url: 'https://youtu.be/ryGP033J_Mo' },
        { label: 'FlyPose in the Wild', url: 'https://www.youtube.com/watch?v=Z5DeeTrwjHk' }
      ]
    },
    {
      id: 'urteam',
      tag: 'UniBw · Research project',
      title: 'URTEAM',
      summary: 'A mixed-reality testbed that links a real drone with a simulated city.',
      description: [
        'URTEAM (Urban/Regional Traffic, Emergency and Airspace Management) is a joint research project of Universität der Bundeswehr München and Hamburg University of Technology on safe urban air mobility: how air taxis and delivery drones can handle emergencies over a city, in coordination with traffic management on the ground.',
        'My part was the mixed-reality environment that connects the real drone on the university\u2019s test site with traffic simulations of a virtual city in AnyLogic.'
      ],
      points: [
        'The drone\u2019s live position is streamed from the ground control station into AnyLogic, where it drives a virtual air taxi over a modelled city with road traffic, traffic lights and pedestrians.',
        'The link works in both directions: events in the simulation, such as an imminent conflict with virtual road users, can send signals back to the real drone.',
        'Real weather and flight dynamics shape the trajectory, while the traffic situation around the landing site can be varied freely in simulation.',
        'Demonstrated in flight: a controlled emergency landing on a busy virtual intersection, with people, vehicles and hand signals on the ground recognised onboard in real time.'
      ],
      cover: { type: 'video', src: 'assets/projects/urteam.mp4', poster: 'assets/projects/urteam.jpg' },
      media: [{ type: 'video', src: 'assets/projects/urteam.mp4', poster: 'assets/projects/urteam.jpg' }],
      links: [{ label: 'Watch on YouTube', url: 'https://youtu.be/e1S-Ccctmps' }]
    },
    {
      id: 'signs',
      tag: 'MRM McCann · Gesture recognition',
      title: 'SIGNS',
      summary: 'Recognising sign-language gestures in real time from continuous video.',
      description: [
        'A gesture recognition model for the real-time detection of unique signs from continuous video, allowing deaf users to access clients’ services.',
        'Built at MRM McCann Frankfurt; the video is the agency’s campaign film for the project.'
      ],
      cover: { type: 'youtube', id: 'TsNPWZW-ETs', zoom: 1.34 },   // zoom crops the thumbnail's black bars
      media: [{ type: 'youtube', id: 'TsNPWZW-ETs' }],
      links: [{ label: 'Watch on YouTube', url: 'https://www.youtube.com/watch?v=TsNPWZW-ETs' }]
    },
    {
      id: 'pose-forecasting',
      tag: 'University of Bonn · MSc thesis',
      title: 'Human Pose Forecasting',
      summary: 'Predicting upcoming poses from a single image.',
      description: [
        'Master\u2019s thesis in the Computer Vision Group at the University of Bonn: an end-to-end system that predicts a person\u2019s poses for multiple future time steps from a single image.',
        'A multi-stage network estimates the pose in the input frame, and a recurrent (LSTM) network forecasts how that pose evolves. Action encoding as context and predicting joint displacements rather than pixel locations both improved the forecasts, giving results competitive with the state of the art on the Penn Action dataset.'
      ],
      cover: { type: 'video', src: 'assets/projects/pose-forecast.mp4', poster: 'assets/projects/pose-forecast.jpg', position: 'top' },
      media: [
        { type: 'video', src: 'assets/projects/pose-forecast-wide.mp4', poster: 'assets/projects/pose-forecast-wide.jpg' }
      ]
    },
    {
      id: 'mrsi',
      tag: 'Jacobs University · BSc thesis',
      title: 'MRSI Visual Analysis',
      summary: 'Interactive exploration of magnetic resonance spectroscopy imaging data.',
      description: [
        'An interactive visualisation and analysis tool for multidimensional MRSI datasets. MRSI measures a chemical resonance spectrum for every voxel, which helps to characterise brain tumours and how far they have spread into healthy tissue.',
        'The tool links the image view, where voxels are overlaid on the anatomical slices, with a projected view of their metabolite data, in which scaling the metabolite axes separates the tissue classes. The animation above uses synthetic data.'
      ],
      cover: { type: 'generated', scene: 'mrsi' },
      media: [{ type: 'generated', scene: 'mrsi' }]
    }
  ],

  languages: [
    { name: 'English', level: 'Fluent' },
    { name: 'German', level: 'Advanced' },
    { name: 'Urdu', level: 'Fluent' }
  ]
};
