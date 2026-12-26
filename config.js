// Add entries inside the arrays. Keep a comma between entries.
const portfolio = {
  name: "Arbi Maksuti",
  about: "I study architecture and use interactive models to explore how a floor plan feels at walking speed. This portfolio brings my drawings and 3D studies together.",
  email: "", // Optional public email
  profile: "https://github.com/arbimaksuti",
  projects: [
    {
    "id": "mountain",
    "title": "Vikendica Malore",
    "type": "Architectural study · Mountain retreat",
    "image": "games/mountain/cover.jpg",
    "description": "Two narrow timber volumes form a mountain retreat. The upper floor shifts over the entrance, opening the bedroom onto a three-metre terrace. Compare the plans, sections and elevations with the interactive model.",
    "files": [
        {
            "title": "Floor plans · PDF",
            "url": "projects/mountain/plans.pdf"
        },
        {
            "title": "Sections · PDF",
            "url": "projects/mountain/sections.pdf"
        },
        {
            "title": "South and north elevations · PDF",
            "url": "projects/mountain/elevations-1.pdf"
        },
        {
            "title": "East and west elevations · PDF",
            "url": "projects/mountain/elevations-2.pdf"
        }
    ],
    "gallery": [
        {
            "title": "Floor plans",
            "image": "projects/mountain/plans.jpg"
        },
        {
            "title": "Sections",
            "image": "projects/mountain/sections.jpg"
        },
        {
            "title": "South and north elevations",
            "image": "projects/mountain/elevations-1.jpg"
        },
        {
            "title": "East and west elevations",
            "image": "projects/mountain/elevations-2.jpg"
        }
    ]
},
    {
      id: "pool", title: "Swimming Pool Complex", type: "Academic study · Indoor aquatics",
      image: "projects/pool/view.jpg",
      description: "Four pools share one hall. The straight edges of the training and diving pools give way to two curved basins for play and recreation. Follow the route from reception through the changing rooms and showers to see how visitors reach the water.",
      files: [{title:"Ground floor plan · PDF", url:"projects/pool/plan.pdf"}],
      gallery: [{title:"Ground floor", image:"projects/pool/ground.jpg"}]
    }
  ],
  games: [
    {title:"Vikendica Malore", project:"mountain", image:"games/mountain/cover.jpg", url:"games/mountain/index.html", description:"Step into a two-storey timber retreat. Explore four seasons, drive the mountain road and glide from the cliff to the lake. Best in landscape mode with WebGL enabled."},
    {title:"Swimming Pool Complex", project:"pool", image:"projects/pool/view.jpg", url:"games/pool/index.html", description:"Walk through the pool hall, changing rooms and spa. The model interprets the ground floor drawing. Dimensions, finishes and furnishings are approximate."},
    {title:"Experiment", image:"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20960%20600%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22g%22%3E%3Cstop%20stop-color%3D%22%23425369%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%230b101b%22%2F%3E%3C%2FradialGradient%3E%3C%2Fdefs%3E%3Cpath%20fill%3D%22url(%23g)%22%20d%3D%22M0%200h960v600H0z%22%2F%3E%3Cg%20fill%3D%22none%22%20stroke%3D%22%23dfbd87%22%3E%3Cpath%20opacity%3D%220.82%22%20d%3D%22M355%20495V257a125%20125%200%200%201%20250%200v238Z%22%2F%3E%3Cpath%20opacity%3D%220.734%22%20d%3D%22M333%20495V257a147%20147%200%200%201%20294%200v238Z%22%2F%3E%3Cpath%20opacity%3D%220.6479999999999999%22%20d%3D%22M311%20495V257a169%20169%200%200%201%20338%200v238Z%22%2F%3E%3Cpath%20opacity%3D%220.5619999999999999%22%20d%3D%22M289%20495V257a191%20191%200%200%201%20382%200v238Z%22%2F%3E%3Cpath%20opacity%3D%220.476%22%20d%3D%22M267%20495V257a213%20213%200%200%201%20426%200v238Z%22%2F%3E%3Cpath%20opacity%3D%220.39%22%20d%3D%22M245%20495V257a235%20235%200%200%201%20470%200v238Z%22%2F%3E%3Cpath%20opacity%3D%220.30399999999999994%22%20d%3D%22M223%20495V257a257%20257%200%200%201%20514%200v238Z%22%2F%3E%3Cpath%20opacity%3D%220.21799999999999997%22%20d%3D%22M201%20495V257a279%20279%200%200%201%20558%200v238Z%22%2F%3E%3Cpath%20opacity%3D%220.132%22%20d%3D%22M179%20495V257a301%20301%200%200%201%20602%200v238Z%22%2F%3E%3Cpath%20stroke-width%3D%224%22%20d%3D%22M465%20277v-13a15%2015%200%201%201%2030%200v13m-39%200h48v36h-48z%22%2F%3E%3C%2Fg%3E%3Ctext%20x%3D%22480%22%20y%3D%22378%22%20text-anchor%3D%22middle%22%20fill%3D%22%23fff4de%22%20font-family%3D%22Georgia%22%20font-size%3D%2242%22%3EExperiment%3C%2Ftext%3E%3C%2Fsvg%3E", url:"https://experiment-7md.pages.dev/", description:"A private 3D walkthrough. A password is required to enter."}
  ],
  library: [
    {title:"Reading the pool plan", type:"Field guide · 3 min", url:"library/pool-guide.html", description:"Trace three routes through the swimming complex and compare the drawing with the walkthrough."},
    {title:"Swimming Pool Complex", type:"Architectural drawing · PDF", url:"projects/pool/plan.pdf", description:"Ground floor plan with pool outlines, circulation and room layouts."}
  ]
};
