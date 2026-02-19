import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    X,
    ExternalLink,
    Trash2,
    Calendar,
    Image as ImageIcon,
    ArrowLeft,
    LayoutIcon,
    FileText,
    Settings,
    User
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import DotGridBackground from '../components/DotGridBackground';
import { cn } from '../lib/utils';

// Helper to format date
const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
};

export default function Profile({ user }) {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'published'); // 'published' or 'drafts'

    useEffect(() => {
        if (!user) {
            navigate('/');
            return;
        }
        fetchUserProjects();
    }, [user, navigate]);

    useEffect(() => {
        const tab = searchParams.get('tab');
        if (tab) setActiveTab(tab);
    }, [searchParams]);

    const fetchUserProjects = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching user projects:', error);
        } else {
            setProjects(data || []);
        }
        setLoading(false);
    };

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        setSearchParams({ tab });
    };

    const removeProduct = async (id) => {
        if (!window.confirm('Are you sure you want to delete this project?')) return;

        try {
            const { error } = await supabase
                .from('projects')
                .delete()
                .eq('id', id)
                .eq('user_id', user?.id);

            if (error) throw error;
            setProjects(projects.filter(p => p.id !== id));
        } catch (error) {
            alert('Error deleting project: ' + error.message);
        }
    };

    const filteredProjects = projects.filter(p =>
        activeTab === 'published' ? p.is_published : !p.is_published
    );

    if (!user) return null;

    return (
        <div className="min-h-screen text-foreground relative overflow-x-hidden font-sans selection:bg-primary/30">
            <DotGridBackground />

            {/* Simple Header */}
            <header className="sticky top-0 z-50 backdrop-blur-md border-b border-gray-200 dark:border-white/10 bg-background/80">
                <div className="container mx-auto px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate('/')}
                            className="p-2 -ml-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-full transition-colors"
                        >
                            <ArrowLeft size={20} className="text-gray-400" />
                        </button>
                        <h1 className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">
                            Dashboard
                        </h1>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/5 border border-primary/10">
                            <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary font-bold">
                                {user.user_metadata?.name?.[0] || user.email[0].toUpperCase()}
                            </div>
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                {user.user_metadata?.name || user.email.split('@')[0]}
                            </span>
                        </div>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-8 py-12 relative z-10">
                {/* Profile Info */}
                <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="space-y-4">
                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 border border-primary/20 flex items-center justify-center text-3xl shadow-xl shadow-primary/5">
                            {user.user_metadata?.name?.[0] || user.email[0].toUpperCase()}
                        </div>
                        <div>
                            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
                                {user.user_metadata?.name || 'Vibe Creator'}
                            </h2>
                            <p className="text-gray-500 dark:text-gray-400">
                                {user.email}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => navigate('/submit-project')}
                        className="px-6 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-all flex items-center gap-2 shadow-lg shadow-primary/20 w-fit"
                    >
                        <Plus size={20} />
                        New Project
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex items-center gap-1 p-1 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl w-fit mb-8">
                    <button
                        onClick={() => handleTabChange('published')}
                        className={cn(
                            "flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-medium transition-all",
                            activeTab === 'published'
                                ? "bg-white dark:bg-black/40 text-primary shadow-sm"
                                : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                        )}
                    >
                        <LayoutIcon size={16} />
                        Published
                        <span className="ml-1 text-xs px-1.5 py-0.5 rounded-full bg-primary/10 text-primary">
                            {projects.filter(p => p.is_published).length}
                        </span>
                    </button>
                    <button
                        onClick={() => handleTabChange('drafts')}
                        className={cn(
                            "flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-medium transition-all",
                            activeTab === 'drafts'
                                ? "bg-white dark:bg-black/40 text-primary shadow-sm"
                                : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                        )}
                    >
                        <FileText size={16} />
                        Drafts
                        <span className="ml-1 text-xs px-1.5 py-0.5 rounded-full bg-gray-200 dark:bg-white/10 text-gray-600 dark:text-gray-400">
                            {projects.filter(p => !p.is_published).length}
                        </span>
                    </button>
                </div>

                {/* Projects Grid */}
                {loading ? (
                    <div className="py-20 flex justify-center">
                        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                    </div>
                ) : filteredProjects.length === 0 ? (
                    <div className="text-center py-24 border border-dashed border-gray-200 dark:border-white/10 rounded-2xl bg-gray-50 dark:bg-white/5 space-y-4">
                        <div className="text-4xl text-gray-300 dark:text-white/10">
                            {activeTab === 'published' ? <LayoutIcon size={48} className="mx-auto" /> : <FileText size={48} className="mx-auto" />}
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                                {activeTab === 'published' ? 'No published projects yet' : 'No drafts found'}
                            </h3>
                            <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
                                {activeTab === 'published'
                                    ? 'Share your first project with the community and let the vibe spread!'
                                    : 'Ideas waiting to happen will appear here as drafts.'}
                            </p>
                        </div>
                        {activeTab === 'published' && (
                            <button
                                onClick={() => navigate('/submit-project')}
                                className="text-primary font-medium hover:underline flex items-center gap-2 mx-auto"
                            >
                                <Plus size={18} /> Get Started
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        <AnimatePresence mode="popLayout">
                            {filteredProjects.map((project) => (
                                <motion.div
                                    key={project.id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    className="group bg-white dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 flex flex-col h-full"
                                >
                                    {/* Project Image */}
                                    <div className="relative aspect-[16/10] overflow-hidden bg-gray-100 dark:bg-white/5">
                                        {project.images && project.images.length > 0 ? (
                                            <img
                                                src={project.images[0]}
                                                alt={project.title}
                                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-300 dark:text-white/10">
                                                <ImageIcon size={48} />
                                            </div>
                                        )}

                                        <div className="absolute top-4 right-4 flex gap-2">
                                            <button
                                                onClick={() => removeProduct(project.id)}
                                                className="p-2 bg-white/90 dark:bg-black/60 text-gray-400 hover:text-red-500 rounded-lg backdrop-blur-sm transition-colors border border-gray-200 dark:border-white/10"
                                                title="Delete Project"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="p-6 flex-1 flex flex-col">
                                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white group-hover:text-primary transition-colors mb-2">
                                            {project.title}
                                        </h3>
                                        <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2 mb-4 flex-1">
                                            {project.description}
                                        </p>
                                        <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-white/5 mt-auto">
                                            <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                                <Calendar size={12} />
                                                {formatDate(project.created_at)}
                                            </div>
                                            {(project.website_link || project.link) && (
                                                <a
                                                    href={project.website_link || project.link}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-primary text-sm font-medium hover:underline flex items-center gap-1"
                                                >
                                                    View <ExternalLink size={14} />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </main>
        </div>
    );
}
