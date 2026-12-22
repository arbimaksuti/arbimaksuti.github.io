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
    {title:"Swimming Pool Complex", project:"pool", image:"projects/pool/view.jpg", url:"games/pool/index.html", description:"Walk through the pool hall, changing rooms and spa. The model interprets the ground floor drawing. Dimensions, finishes and furnishings are approximate."}
  ],
  library: [
    {title:"Reading the pool plan", type:"Field guide · 3 min", url:"library/pool-guide.html", description:"Trace three routes through the swimming complex and compare the drawing with the walkthrough."},
    {title:"Swimming Pool Complex", type:"Architectural drawing · PDF", url:"projects/pool/plan.pdf", description:"Ground floor plan with pool outlines, circulation and room layouts."}
  ]
};
