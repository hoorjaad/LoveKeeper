import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Plus, Book, Clock, Trash2, Loader2, LogIn } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "react-hot-toast";
import { storage } from "../services/storage";
import { Project } from "../types";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user, signIn, loading: authLoading } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      setIsLoading(true);
      storage.getProjects().then(p => {
        setProjects(p.sort((a, b) => b.updatedAt - a.updatedAt));
        setIsLoading(false);
      });
    } else {
      setProjects([]);
      setIsLoading(false);
    }
  }, [user]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !user) return;

    const toastId = toast.loading("Weaving your first threads...");
    try {
      const newProject: Project = {
        id: Math.random().toString(36).substring(2, 9),
        title: newTitle,
        description: "A new story project.",
        updatedAt: Date.now(),
        characters: [],
        locations: [],
        relationships: []
      };

      await storage.saveProject(newProject);
      setProjects([newProject, ...projects]);
      setNewTitle("");
      setIsCreating(false);
      toast.success("Project woven successfully", { id: toastId });
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to create project. Please check if your email is verified.", { id: toastId });
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this project?")) {
      const toastId = toast.loading("Dissolving project...");
      try {
        await storage.deleteProject(id);
        setProjects(projects.filter(p => p.id !== id));
        toast.success("Project dissolved", { id: toastId });
      } catch (err) {
        toast.error("Failed to delete project", { id: toastId });
      }
    }
  };

  if (authLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-8 h-8 text-natural-primary animate-spin" />
        <p className="text-sm font-medium text-natural-text/60 font-sans tracking-wide">Authenticating...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center space-y-8">
        <div className="w-20 h-20 bg-natural-muted rounded-[2.5rem] flex items-center justify-center mx-auto shadow-inner">
          <Book className="w-10 h-10 text-natural-primary" />
        </div>
        <div>
          <h2 className="text-4xl font-light italic serif text-natural-primary mb-4">Welcome to LoreKeeper</h2>
          <p className="text-natural-text/70 leading-relaxed italic">
            Please sign in to start creating and managing your story lore. Your projects will be securely synced across your devices.
          </p>
        </div>
        <button 
          onClick={signIn}
          className="inline-flex items-center gap-3 bg-natural-primary text-white px-10 py-4 rounded-full font-sans font-bold uppercase tracking-widest hover:bg-natural-primary/90 transition-all shadow-xl shadow-natural-primary/20 active:scale-95"
        >
          <LogIn className="w-5 h-5" />
          <span>Sign in with Google</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <section>
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-5xl font-light tracking-tight text-natural-primary mb-2 italic serif">Your Library</h2>
            <p className="text-[10px] text-natural-primary/40 font-sans font-bold uppercase tracking-[0.2em]">
              {isLoading ? "Fetching projects..." : `Active Story Projects (${projects.length})`}
            </p>
          </div>
          <button 
            onClick={() => setIsCreating(true)}
            className="flex items-center gap-2 bg-natural-primary text-white px-6 py-3 rounded-full hover:bg-natural-primary/90 transition-all active:scale-95 shadow-lg shadow-natural-primary/20 font-sans text-xs font-bold uppercase tracking-widest"
          >
            <Plus className="w-4 h-4" />
            <span>New Project</span>
          </button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm animate-pulse h-48" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {isCreating && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white/50 border-2 border-dashed border-natural-primary/20 rounded-[32px] p-8 flex flex-col items-center justify-center text-center space-y-4"
                >
                  <div className="w-12 h-12 bg-natural-muted rounded-full flex items-center justify-center">
                    <Book className="w-6 h-6 text-natural-primary" />
                  </div>
                  <h3 className="font-bold text-natural-primary font-sans uppercase tracking-widest text-[10px]">Name your story</h3>
                  <form onSubmit={handleCreate} className="w-full">
                    <input
                      autoFocus
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="e.g. Dune, The Hobbit..."
                      className="w-full bg-white border border-natural-primary/10 rounded-2xl px-4 py-3 placeholder:text-natural-primary/30 focus:ring-2 focus:ring-natural-primary/20 outline-none transition-all mb-4 text-center font-serif text-lg"
                    />
                    <div className="flex gap-2">
                      <button 
                        type="button" 
                        onClick={() => setIsCreating(false)}
                        className="flex-1 py-2 text-xs font-bold font-sans uppercase tracking-widest text-natural-primary/40 hover:text-natural-primary"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit"
                        className="flex-1 py-2 bg-natural-primary text-white rounded-xl text-xs font-bold font-sans uppercase tracking-widest shadow-md shadow-natural-primary/10"
                      >
                        Create
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}

              {projects.map((project, index) => (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link 
                    to={`/project/${project.id}`}
                    className="group block bg-white rounded-[32px] p-8 border border-natural-primary/5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all"
                  >
                    <div className="flex justify-between items-start mb-6">
                      <div className="w-12 h-12 bg-natural-bg rounded-full flex items-center justify-center group-hover:bg-natural-secondary transition-colors">
                        <Book className="w-5 h-5 text-natural-primary/40 group-hover:text-natural-primary transition-colors" />
                      </div>
                      <button 
                        onClick={(e) => handleDelete(project.id, e)}
                        className="p-2 text-natural-primary/10 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <h3 className="text-2xl font-light text-natural-primary mb-2 truncate serif">{project.title}</h3>
                    <p className="text-sm text-natural-text/60 line-clamp-2 mb-6 h-10 italic leading-relaxed">{project.description}</p>
                    
                    <div className="flex items-center justify-between pt-4 border-t border-natural-primary/5">
                      <div className="flex items-center gap-1.5 text-[9px] font-sans font-bold uppercase tracking-[0.2em] text-natural-primary/30">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(project.updatedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </AnimatePresence>

            {projects.length === 0 && !isCreating && (
              <div className="col-span-full py-20 text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="max-w-xs mx-auto space-y-4">
                  <div className="w-16 h-16 bg-natural-muted rounded-[32px] flex items-center justify-center mx-auto mb-6">
                    <Book className="w-8 h-8 text-natural-primary/20" />
                  </div>
                  <h3 className="text-2xl font-light text-natural-primary serif italic">Start your first story</h3>
                  <p className="text-sm text-natural-text/50 italic">Create a project to begin tracking characters, places, and lore.</p>
                  <button 
                    onClick={() => setIsCreating(true)}
                    className="inline-flex items-center gap-3 bg-natural-primary text-white px-8 py-3 rounded-full hover:bg-natural-primary/90 transition-all font-sans text-xs font-bold uppercase tracking-widest shadow-lg shadow-natural-primary/20"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Project</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      <section className="bg-natural-primary rounded-[3rem] p-16 text-white overflow-hidden relative shadow-2xl shadow-natural-primary/20">
        <div className="relative z-10 max-w-2xl">
          <h2 className="text-5xl font-light mb-6 italic serif">Don't get lost in the lore.</h2>
          <p className="text-natural-secondary text-xl mb-10 leading-relaxed italic">
            LoreKeeper utilizes a "Loom & Resonance" system powered by AI to automatically extract entities and map their intricate webs.
          </p>
          <button className="bg-white text-natural-primary px-10 py-4 rounded-full font-sans text-xs font-bold uppercase tracking-widest hover:bg-natural-bg transition-colors shadow-xl shadow-black/20">
            Explore Documentation
          </button>
        </div>
        
        {/* Abstract background shapes */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/5 rounded-full blur-[100px] -mr-32 -mt-32 shrink-0" />
        <div className="absolute bottom-0 right-1/4 w-[300px] h-[300px] bg-natural-secondary/10 rounded-full blur-[80px] shrink-0" />
      </section>
    </div>
  );
}
