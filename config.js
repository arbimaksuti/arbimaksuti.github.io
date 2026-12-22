// Add entries inside the arrays. Keep a comma between entries.
const portfolio = {
  name: "Arbi Maksuti",
  about: "I study architecture and use interactive models to explore how a floor plan feels at walking speed. This portfolio brings my drawings and 3D studies together.",
  email: "", // Optional public email
  profile: "https://github.com/arbimaksuti",
  projects: [
    {
      id: "pool", title: "Swimming Pool Complex", type: "Academic study · Indoor aquatics",
      image: "projects/pool/view.jpg",
      description: "Four pools share one hall. The straight edges of the training and diving pools give way to two curved basins for play and recreation. Follow the route from reception through the changing rooms and showers to see how visitors reach the water.",
      files: [{title:"Ground floor plan · PDF", url:"projects/pool/plan.pdf"}],
      gallery: [{title:"Ground floor", image:"projects/pool/ground.jpg"}]
    }
  ],
  games: [
    {title:"Swimming Pool Complex", project:"pool", image:"projects/pool/view.jpg", url:"games/pool/index.html", description:"Walk through the pool hall, changing rooms and spa. The model interprets the ground floor drawing. Dimensions, finishes and furnishings are approximate."}
  ],
  library: [
    {title:"Reading the pool plan", type:"Field guide · 3 min", url:"library/pool-guide.html", description:"Trace three routes through the swimming complex and compare the drawing with the walkthrough."},
    {title:"Swimming Pool Complex", type:"Architectural drawing · PDF", url:"projects/pool/plan.pdf", description:"Ground floor plan with pool outlines, circulation and room layouts."}
  ]
};
