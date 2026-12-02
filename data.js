export const demoTracks = [
  { id: "t1", title: "Self Control", artist: "Frank Ocean", album: "Blonde", duration: "04:09", cover: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=600&q=85" },
  { id: "t2", title: "Ivy", artist: "Frank Ocean", album: "Blonde", duration: "04:09", cover: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=600&q=85" },
  { id: "t3", title: "Pink + White", artist: "Frank Ocean", album: "Blonde", duration: "03:04", cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&q=85" },
  { id: "t4", title: "Moscow Mule", artist: "Bad Bunny", album: "Un Verano Sin Ti", duration: "04:05", cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&q=85" },
  { id: "t5", title: "Me Porto Bonito", artist: "Bad Bunny", album: "Un Verano Sin Ti", duration: "02:58", cover: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=600&q=85" }
];

export const starterGifts = [
  {
    id: "sample-1",
    title: "Hay cosas que no sé decirte",
    recipient: "Alguien especial",
    note: "Hay canciones que me recuerdan a ti. Quería compartirlas contigo.",
    createdAt: new Date().toISOString(),
    tracks: [
      { ...demoTracks[0], message: "Quiero que prestes atención a esta parte. Me hace pensar en nosotros.", start: "02:14", end: "02:48", voiceName: "" },
      { ...demoTracks[1], message: "Esta me recuerda a una conversación que tuvimos.", start: "", end: "", voiceName: "" }
    ]
  }
];
