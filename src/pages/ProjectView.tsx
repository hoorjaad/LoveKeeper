import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { 
  Users, MapPin, Share2, Sparkles, Plus, 
  ChevronLeft, Save, Trash2, UserPlus, Info, 
  ArrowRight, Search, Wand2, Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "react-hot-toast";
import { storage } from "../services/storage";
import { extractLore } from "../services/ai";
import { generateCharacterAvatar } from "../services/images";
import { Project, Character, Location, Relationship } from "../types";
import RelationshipGraph from "../components/RelationshipGraph";

type Tab = "characters" | "locations" | "relationships" | "ai";

export default function ProjectView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("characters");
  const [extractionText, setExtractionText] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) {
      setIsLoading(true);
      storage.getProject(id).then(p => {
        if (p) setProject(p);
        else navigate("/");
        setIsLoading(false);
      });
    }
  }, [id, navigate]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-8 h-8 text-natural-primary animate-spin" />
        <p className="text-sm font-medium text-natural-text/60 italic">Loading project lore...</p>
      </div>
    );
  }

  if (!project) return null;

  const updateCharacter = async (char: Character) => {
    const updatedChars = project.characters.map(c => c.id === char.id ? char : c);
    setProject({ ...project, characters: updatedChars });
    await storage.saveCharacter(project.id, char);
  };

  const updateLocation = async (loc: Location) => {
    const updatedLocs = project.locations.map(l => l.id === loc.id ? loc : l);
    setProject({ ...project, locations: updatedLocs });
    await storage.saveLocation(project.id, loc);
  };

  const addCharacter = async () => {
    const newChar: Character = {
      id: Math.random().toString(36).substring(2, 9),
      name: "New Character",
      role: "Supporting",
      description: "",
      characteristics: [],
      aliases: []
    };
    const updatedProject = { ...project, characters: [...project.characters, newChar] };
    setProject(updatedProject);
    await storage.saveCharacter(project.id, newChar);
  };

  const addLocation = async () => {
    const newLoc: Location = {
      id: Math.random().toString(36).substring(2, 9),
      name: "New Location",
      description: "",
      significance: ""
    };
    const updatedProject = { ...project, locations: [...project.locations, newLoc] };
    setProject(updatedProject);
    await storage.saveLocation(project.id, newLoc);
  };

  const handleExtraction = async () => {
    if (!extractionText.trim()) return;
    const toastId = toast.loading("Resonating with the Loom...");
    setIsExtracting(true);
    try {
      const result = await extractLore(extractionText);
      
      const newChars = [...project.characters];
      const newLocs = [...project.locations];
      
      const charPromises: Promise<void>[] = [];
      const locPromises: Promise<void>[] = [];

      result.characters.forEach(c => {
        if (c.name && !newChars.find(ex => ex.name.toLowerCase() === c.name?.toLowerCase())) {
          const char = {
            id: Math.random().toString(36).substring(2, 9),
            name: c.name,
            role: c.role || "Supporting",
            description: c.description || "",
            characteristics: c.characteristics || [],
            aliases: c.aliases || []
          };
          newChars.push(char);
          charPromises.push(storage.saveCharacter(project.id, char));
        }
      });

      result.locations.forEach(l => {
        if (l.name && !newLocs.find(ex => ex.name.toLowerCase() === l.name?.toLowerCase())) {
          const loc = {
            id: Math.random().toString(36).substring(2, 9),
            name: l.name,
            description: l.description || "",
            significance: l.significance || ""
          };
          newLocs.push(loc);
          locPromises.push(storage.saveLocation(project.id, loc));
        }
      });

      await Promise.all([...charPromises, ...locPromises]);
      setProject({ ...project, characters: newChars, locations: newLocs });
      setExtractionText("");
      setActiveTab("characters");
      toast.success("Lore extracted successfully", { id: toastId });
    } catch (err) {
      console.error(err);
      toast.error("Failed to extract lore", { id: toastId });
    } finally {
      setIsExtracting(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link to="/" className="p-2 hover:bg-white rounded-full border border-transparent hover:border-natural-primary/10 transition-all">
            <ChevronLeft className="w-5 h-5 text-natural-primary/40" />
          </Link>
          <div>
            <h2 className="text-4xl font-light text-natural-primary tracking-tight serif italic">{project.title}</h2>
            <div className="flex items-center gap-2 text-[10px] text-natural-primary/40 font-sans font-bold uppercase tracking-widest mt-1">
              <span>{project.characters.length} Characters</span>
              <span className="w-1 h-1 bg-natural-primary/20 rounded-full" />
              <span>{project.locations.length} Locations</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <div className="px-4 py-2 bg-white/50 backdrop-blur-sm border border-natural-primary/10 rounded-full text-[9px] font-sans font-bold uppercase tracking-widest text-natural-primary/40 flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-green-600/40 rounded-full animate-pulse" />
            Loom Sync Active
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 p-1 bg-natural-muted/30 rounded-full w-fit">
        {[
          { id: "characters", icon: Users, label: "Characters" },
          { id: "locations", icon: MapPin, label: "Locations" },
          { id: "relationships", icon: Share2, label: "Relationships" },
          { id: "ai", icon: Sparkles, label: "AI Weaver" }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as Tab)}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-[10px] font-sans font-bold uppercase tracking-widest transition-all ${
              activeTab === tab.id 
                ? "bg-white text-natural-primary shadow-sm border border-natural-primary/5" 
                : "text-natural-primary/40 hover:text-natural-primary"
            }`}
          >
            <tab.icon className="w-3 h-3" />
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === "characters" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-light italic serif text-natural-primary">Dramatis Personae</h3>
                <button 
                  onClick={addCharacter}
                  className="flex items-center gap-2 text-[10px] text-natural-primary font-sans font-bold uppercase tracking-widest hover:text-natural-primary/70 transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  Add New Entity
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {project.characters.map((char) => (
                  <div key={char.id} className="bg-white rounded-[32px] p-8 border border-natural-primary/5 shadow-xl shadow-natural-primary/5 group relative">
                    <div className="flex gap-6 mb-6">
                      <div className="relative group/avatar">
                        {char.avatarUrl ? (
                          <img 
                            src={char.avatarUrl} 
                            alt={char.name} 
                            className="w-20 h-20 rounded-full object-cover border-4 border-natural-muted shadow-inner" 
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-20 h-20 rounded-full bg-natural-muted flex items-center justify-center shrink-0 border-4 border-white shadow-inner">
                            <span className="text-3xl text-natural-primary/20 italic font-bold">
                              {char.name?.[0] || "?"}
                            </span>
                          </div>
                        )}
                        <button
                          onClick={async () => {
                            const btn = document.activeElement as HTMLButtonElement;
                            const toastId = toast.loading("Resonating portrait...");
                            btn.disabled = true;
                            try {
                              const url = await generateCharacterAvatar(char.name, char.description, char.role);
                              if (url) {
                                const updated = { ...char, avatarUrl: url };
                                await updateCharacter(updated);
                                toast.success("Portrait generated", { id: toastId });
                              } else {
                                toast.error("Failed to generate", { id: toastId });
                              }
                            } catch (err) {
                               toast.error("Error generating portrait", { id: toastId });
                            }
                            btn.disabled = false;
                          }}
                          title="Resonate AI Portrait"
                          className="absolute -bottom-1 -right-1 p-2 bg-white border border-natural-primary/10 rounded-full shadow-lg opacity-0 group-hover/avatar:opacity-100 transition-opacity hover:bg-natural-bg hover:text-natural-primary disabled:opacity-50"
                        >
                          <Sparkles className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <input 
                          type="text"
                          value={char.name}
                          onChange={(e) => {
                            updateCharacter({ ...char, name: e.target.value });
                          }}
                          className="w-full text-2xl font-light text-natural-primary border-none p-0 focus:ring-0 truncate bg-transparent serif"
                        />
                        <select 
                          value={char.role}
                          onChange={(e) => {
                            updateCharacter({ ...char, role: e.target.value });
                          }}
                          className="inline-block w-fit px-3 py-1 bg-natural-primary/10 text-natural-primary text-[9px] uppercase font-bold rounded-full mt-1 tracking-[0.15em] font-sans border-none focus:ring-0 cursor-pointer"
                        >
                          <option>Protagonist</option>
                          <option>Antagonist</option>
                          <option>Supporting</option>
                          <option>Minor</option>
                        </select>
                      </div>
                    </div>
                    <textarea 
                      value={char.description}
                      placeholder="Add a brief description..."
                      onChange={(e) => {
                        updateCharacter({ ...char, description: e.target.value });
                      }}
                      className="w-full text-sm text-natural-text/70 bg-natural-bg/50 rounded-2xl p-4 border-none focus:ring-1 focus:ring-natural-primary/10 min-h-[100px] resize-none italic leading-relaxed"
                    />
                    <div className="mt-6 flex flex-wrap gap-2">
                       {char.characteristics.map((trait, i) => (
                         <span key={i} className="px-4 py-1.5 bg-natural-bg rounded-full text-[10px] font-sans font-bold text-natural-primary/50 uppercase tracking-widest">{trait}</span>
                       ))}
                    </div>
                  </div>
                ))}
                {project.characters.length === 0 && (
                  <div className="col-span-full py-12 text-center bg-white rounded-3xl border border-dashed border-gray-200">
                    <p className="text-sm text-gray-400">No characters yet. Try adding one or use the AI Assistant.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "locations" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-light italic serif text-natural-primary">Atlas of Names</h3>
                <button 
                  onClick={addLocation}
                  className="flex items-center gap-2 text-[10px] text-natural-primary font-sans font-bold uppercase tracking-widest hover:text-natural-primary/70 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Landmark
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {project.locations.map((loc) => (
                    <div key={loc.id} className="bg-natural-primary text-white rounded-[32px] p-8 border border-white/10 shadow-xl shadow-natural-primary/20">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-white/10 rounded-full">
                          <MapPin className="w-4 h-4 text-natural-secondary" />
                        </div>
                        <input 
                          type="text"
                          value={loc.name}
                          onChange={(e) => {
                            updateLocation({ ...loc, name: e.target.value });
                          }}
                          className="font-bold text-natural-secondary border-none p-0 focus:ring-0 bg-transparent text-lg font-serif"
                        />
                      </div>
                      <textarea 
                        value={loc.description}
                        placeholder="Describe this place in the world..."
                        onChange={(e) => {
                          updateLocation({ ...loc, description: e.target.value });
                        }}
                        className="w-full text-xs text-white/70 bg-white/5 rounded-2xl p-4 border-none focus:ring-1 focus:ring-white/10 min-h-[100px] resize-none italic leading-relaxed"
                      />
                    </div>
                 ))}
                 {project.locations.length === 0 && (
                  <div className="col-span-full py-20 text-center bg-white/50 rounded-[32px] border-2 border-dashed border-natural-primary/10">
                    <p className="text-sm text-natural-primary/30 italic">The world map is waiting for its first landmark.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "relationships" && (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
               <div className="lg:col-span-3">
                 <RelationshipGraph characters={project.characters} relationships={project.relationships} />
               </div>
               <div className="space-y-6">
                  <div className="bg-white rounded-[32px] p-8 border border-natural-primary/5 shadow-xl shadow-natural-primary/5">
                    <h4 className="text-sm font-bold uppercase tracking-widest text-natural-primary mb-6 font-sans">Weave Connection</h4>
                    <form className="space-y-6" onSubmit={async (e) => {
                      e.preventDefault();
                      const form = e.currentTarget as HTMLFormElement;
                      const source = (form.elements.namedItem("source") as HTMLSelectElement).value;
                      const target = (form.elements.namedItem("target") as HTMLSelectElement).value;
                      const type = (form.elements.namedItem("type") as HTMLInputElement).value;
                      if (!source || !target || source === target) return;
                      
                      const newRel: Relationship = {
                        id: Math.random().toString(36).substring(2, 9),
                        sourceId: source,
                        targetId: target,
                        type,
                        description: ""
                      };
                      setProject({ ...project, relationships: [...project.relationships, newRel] });
                      await storage.saveRelationship(project.id, newRel);
                      form.reset();
                    }}>
                      <div>
                        <label className="block text-[10px] font-bold text-natural-primary/40 uppercase tracking-widest mb-2 font-sans">Source Entity</label>
                        <select name="source" className="w-full bg-natural-muted/30 border border-natural-primary/10 rounded-2xl text-sm p-3 focus:ring-2 focus:ring-natural-primary/20 appearance-none font-serif italic">
                           <option value="">Select Character</option>
                           {project.characters.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      </div>
                      <div className="flex justify-center">
                        <ArrowRight className="w-5 h-5 text-natural-primary/10 transform rotate-90 lg:rotate-0" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-natural-primary/40 uppercase tracking-widest mb-2 font-sans">Target Entity</label>
                        <select name="target" className="w-full bg-natural-muted/30 border border-natural-primary/10 rounded-2xl text-sm p-3 focus:ring-2 focus:ring-natural-primary/20 appearance-none font-serif italic">
                           <option value="">Select Character</option>
                           {project.characters.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      </div>
                      <div>
                         <label className="block text-[10px] font-bold text-natural-primary/40 uppercase tracking-widest mb-2 font-sans">Nature of Resonance</label>
                         <input name="type" type="text" placeholder="e.g. Rivalry, Kinship" className="w-full bg-natural-muted/30 border border-natural-primary/10 rounded-2xl text-sm p-3 focus:ring-2 focus:ring-natural-primary/20 placeholder:text-natural-primary/20 font-serif italic" />
                      </div>
                      <button type="submit" className="w-full bg-natural-primary text-white py-4 rounded-full text-xs font-bold font-sans uppercase tracking-[0.2em] shadow-lg shadow-natural-primary/20 hover:bg-natural-primary/90 transition-all">
                        Commit Loom
                      </button>
                    </form>
                  </div>
                  <div className="bg-natural-muted/50 rounded-[32px] p-8 border border-natural-primary/5">
                    <div className="flex items-center gap-2 mb-4">
                       <Info className="w-4 h-4 text-natural-primary" />
                       <h5 className="text-[10px] font-bold text-natural-primary uppercase tracking-widest font-sans">Visual Guide</h5>
                    </div>
                    <p className="text-xs text-natural-primary/60 leading-relaxed italic">
                      Nodes reveal the weight of names. Protagonists resonate in deeper tones. Web lines indicate the threads connecting them.
                    </p>
                  </div>
               </div>
            </div>
          )}

          {activeTab === "ai" && (
            <div className="max-w-4xl mx-auto space-y-12 py-12">
              <div className="text-center space-y-6">
                <div className="w-20 h-20 bg-natural-primary rounded-full flex items-center justify-center mx-auto shadow-2xl shadow-natural-primary/30">
                   <Sparkles className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-4xl font-light text-natural-primary serif italic">Lore Extraction Loom</h3>
                <p className="text-natural-text/60 text-lg italic max-w-lg mx-auto">
                  Feed a text snippet into the Loom. Our resonance engines will identify characters, domains, and traits.
                </p>
              </div>

              <div className="bg-white rounded-[3rem] p-12 border border-natural-primary/5 shadow-2xl shadow-natural-primary/5 space-y-8">
                <div className="relative">
                  <textarea
                    rows={12}
                    value={extractionText}
                    onChange={(e) => setExtractionText(e.target.value)}
                    placeholder="Describe the awakening of the Weaver..."
                    className="w-full bg-natural-bg/30 border-none rounded-[2rem] p-10 text-xl text-natural-text placeholder:text-natural-primary/10 focus:ring-2 focus:ring-natural-primary/10 outline-none transition-all resize-none font-serif leading-relaxed italic"
                  />
                  {!extractionText && (
                    <div className="absolute top-10 left-10 pointer-events-none flex flex-col gap-6 opacity-30">
                       <div className="h-6 w-96 bg-natural-primary/5 rounded-full animate-pulse" />
                       <div className="h-6 w-64 bg-natural-primary/5 rounded-full animate-pulse" />
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-6">
                  <div className="flex items-center gap-3 text-[10px] text-natural-primary/30 font-sans font-bold uppercase tracking-[0.2em] border-l border-natural-primary/10 pl-6 h-12">
                     <Wand2 className="w-5 h-5" />
                     <span>Gemini Resonance Protocol 3.0</span>
                  </div>
                  <button
                    onClick={handleExtraction}
                    disabled={!extractionText.trim() || isExtracting}
                    className="flex items-center gap-4 bg-natural-primary text-white px-12 py-5 rounded-full font-sans text-xs font-bold uppercase tracking-[0.25em] shadow-2xl shadow-natural-primary/20 hover:bg-natural-primary/95 disabled:bg-natural-muted disabled:text-natural-primary/20 disabled:cursor-not-allowed transition-all active:scale-95"
                  >
                    {isExtracting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Resonating...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5" />
                        <span>Run Extraction</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                 {[
                   { title: "Contextual Weaving", desc: "LoreKeeper smartly detects existing threads and updates them with new traits." },
                   { title: "Atmospheric Pulse", desc: "It understands complex relationships even from small dialogue snippets." },
                   { title: "Deep Resonance", desc: "It extracts physical descriptions, items possessed, and emotional states." }
                 ].map((feat, i) => (
                   <div key={i} className="bg-white/50 border border-natural-primary/5 rounded-[32px] p-8">
                      <h4 className="text-[10px] font-bold text-natural-primary uppercase tracking-[0.15em] mb-3 font-sans">{feat.title}</h4>
                      <p className="text-xs text-natural-primary/50 leading-relaxed italic">{feat.desc}</p>
                   </div>
                 ))}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
