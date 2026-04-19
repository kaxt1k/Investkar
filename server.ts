import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { Startup, DealRoom, Message, Idea } from "./src/types";
import { createServer } from "http";
import { Server } from "socket.io";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: { origin: "*" }
  });
  const PORT = 3000;

  app.use(express.json());

  // --- In-Memory Database (for demo) ---
  let startups: Startup[] = [
    {
      id: "1",
      founderId: "founder_1",
      companyName: "EcoFlow",
      pitch: "Sustainable water filtration systems for urban homes.",
      industry: "GreenTech",
      fundingStage: "SEED",
      valuation: 50000000,
      ask: 5000000,
      financials: "MRR: ₹10 Lakhs, Growth: 15% WoW",
      mediaGallery: [
        { type: 'IMAGE', url: 'https://picsum.photos/seed/ecoflow1/1000/600', title: 'Product Dashboard' },
        { type: 'IMAGE', url: 'https://picsum.photos/seed/ecoflow2/1000/600', title: 'Purification Unit' },
        { type: 'VIDEO', url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', title: 'Product Demo' }
      ],
      viewCount: 1240,
      shortlistCount: 45,
      upvotes: 89,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "2",
      founderId: "founder_2",
      companyName: "SafeChain",
      pitch: "Block-chain based security for modern fintech apps.",
      industry: "Fintech",
      fundingStage: "SERIES_A",
      valuation: 150000000,
      ask: 30000000,
      financials: "Burn rate: ₹65 Lakhs/mo, Runway: 14mo",
      mediaGallery: [
        { type: 'IMAGE', url: 'https://picsum.photos/seed/safechain1/1000/600', title: 'Security Architecture' },
        { type: 'IMAGE', url: 'https://picsum.photos/seed/safechain2/1000/600', title: 'Compliance Report' }
      ],
      viewCount: 850,
      shortlistCount: 32,
      upvotes: 56,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "3",
      founderId: "founder_3",
      companyName: "LunaLabs",
      pitch: "AI-driven personalized healthcare diagnostics.",
      industry: "HealthTech",
      fundingStage: "PRE_SEED",
      valuation: 25000000,
      ask: 3000000,
      financials: "Beta users: 2,500+, CAC: ₹350",
      viewCount: 2100,
      shortlistCount: 12,
      upvotes: 145,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "4",
      founderId: "founder_4",
      companyName: "OrbitLogistics",
      pitch: "Satellite tracking for global supply chain optimization.",
      industry: "Logistics",
      fundingStage: "SERIES_B",
      valuation: 1000000000,
      ask: 150000000,
      financials: "ARR: ₹35 Cr, Net Retention: 115%",
      viewCount: 156,
      shortlistCount: 8,
      upvotes: 23,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  ];
  
  let dealRooms: DealRoom[] = [];
  let favorites: string[] = []; // Store startup IDs for demo_investor_id
  let ideas: Idea[] = [
    {
      id: "i1",
      authorId: "founder_1",
      authorName: "Sarah J.",
      content: "What if we applied EcoFlow's filtration to space travel?",
      createdAt: new Date().toISOString(),
      role: 'FOUNDER'
    },
    {
      id: "i2",
      authorId: "demo_investor_id",
      authorName: "Sterling V.",
      content: "Looking for sustainable energy startups in Southeast Asia!",
      createdAt: new Date().toISOString(),
      role: 'INVESTOR'
    }
  ];

  // --- Socket.io Logic ---
  io.on("connection", (socket) => {
    socket.on("join-room", (roomId) => {
      socket.join(roomId);
    });

    socket.on("send-message", ({ roomId, message }) => {
      const room = dealRooms.find(r => r.id === roomId);
      if (room) {
        const newMessage: Message = {
          id: Math.random().toString(36).substring(7),
          senderId: message.senderId,
          text: message.text,
          createdAt: new Date().toISOString()
        };
        room.messages.push(newMessage);
        room.updatedAt = new Date().toISOString();
        io.to(roomId).emit("new-message", newMessage);
      }
    });
  });

  // --- API Routes ---
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "InvestKaro API is healthy" });
  });

  // Deal Rooms API
  app.get("/api/deal-rooms", (req, res) => {
    const { userId } = req.query;
    const userRooms = dealRooms.filter(r => r.investorId === userId || r.founderId === userId);
    
    // Enrich with startup info
    const enriched = userRooms.map(room => ({
      ...room,
      startup: startups.find(s => s.id === room.startupId)
    }));
    
    res.json(enriched);
  });

  app.post("/api/deal-rooms", (req, res) => {
    const { startupId, investorId, founderId } = req.body;
    
    let existingRoom = dealRooms.find(r => 
      r.startupId === startupId && r.investorId === investorId
    );

    if (existingRoom) {
      return res.json(existingRoom);
    }

    const newRoom: DealRoom = {
      id: `deal_${Math.random().toString(36).substring(7)}`,
      startupId,
      investorId,
      founderId,
      status: 'NEGOTIATING',
      messages: [],
      documents: [],
      dueDiligence: [
        { id: 'dd1', title: 'Verify Revenue', description: 'Confirm ARR/MRR matches bank statements.', category: 'FINANCIAL', status: 'TODO' },
        { id: 'dd2', title: 'Cap Table Audit', description: 'Review all equity holders.', category: 'LEGAL', status: 'TODO' },
        { id: 'dd3', title: 'Team LinkedIn Check', description: 'Verify employment history of key team members.', category: 'TEAM', status: 'TODO' }
      ],
      updatedAt: new Date().toISOString()
    };

    dealRooms.push(newRoom);
    res.status(201).json(newRoom);
  });

  // Favorites API
  app.get("/api/favorites", (req, res) => {
    res.json(favorites);
  });

  app.post("/api/favorites/toggle", (req, res) => {
    const { startupId } = req.body;
    const index = favorites.indexOf(startupId);
    if (index > -1) {
      favorites.splice(index, 1);
      res.json({ saved: false });
    } else {
      favorites.push(startupId);
      res.json({ saved: true });
    }
  });

  // Ideas API
  app.get("/api/ideas", (req, res) => {
    res.json(ideas);
  });

  app.post("/api/ideas", (req, res) => {
    const newIdea: Idea = {
      id: Math.random().toString(36).substring(7),
      ...req.body,
      createdAt: new Date().toISOString(),
    };
    ideas.unshift(newIdea);
    res.status(201).json(newIdea);
  });

  // Startup filtering and searching
  app.get("/api/startups", (req, res) => {
    const { industry, stage, search } = req.query;
    let filtered = [...startups];

    if (industry) {
      filtered = filtered.filter(s => s.industry.toLowerCase() === (industry as string).toLowerCase());
    }
    if (stage) {
      filtered = filtered.filter(s => s.fundingStage === stage);
    }
    if (search) {
      const query = (search as string).toLowerCase();
      filtered = filtered.filter(s => 
        s.companyName.toLowerCase().includes(query) || 
        s.pitch.toLowerCase().includes(query)
      );
    }

    res.json(filtered);
  });

  app.get("/api/startups/:id", (req, res) => {
    const startup = startups.find(s => s.id === req.params.id);
    if (startup) res.json(startup);
    else res.status(404).json({ error: "Not found" });
  });

  app.patch("/api/startups/:id", (req, res) => {
    const { id } = req.params;
    const index = startups.findIndex(s => s.id === id);
    if (index === -1) return res.status(404).json({ error: "Not found" });
    
    startups[index] = { 
      ...startups[index], 
      ...req.body, 
      updatedAt: new Date().toISOString() 
    };
    res.json(startups[index]);
  });

  app.post("/api/startups/:id/upvote", (req, res) => {
    const startup = startups.find(s => s.id === req.params.id);
    if (startup) {
      startup.upvotes += 1;
      res.json({ upvotes: startup.upvotes });
    } else {
      res.status(404).json({ error: "Not found" });
    }
  });

  app.post("/api/startups/:id/track-view", (req, res) => {
    const startup = startups.find(s => s.id === req.params.id);
    if (startup) {
      startup.viewCount += 1;
      res.json({ views: startup.viewCount });
    } else {
      res.status(404).json({ error: "Not found" });
    }
  });

  // Startup registration
  app.post("/api/startups", (req, res) => {
    const newStartup: Startup = {
      id: Math.random().toString(36).substring(7),
      ...req.body,
      viewCount: 0,
      shortlistCount: 0,
      upvotes: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    startups.push(newStartup);
    res.status(201).json(newStartup);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
