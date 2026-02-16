import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, ExternalLink, Trash2, Calendar, Link as LinkIcon, Image as ImageIcon, Search, ChevronDown, LayoutGrid, FileText, LayoutIcon } from 'lucide-react';
import DotGridBackground from './components/DotGridBackground';
import ProjectShowcase from './components/ProjectShowcase';
import SubmitProject from './pages/SubmitProject';
import { supabase } from './lib/supabaseClient';
import { cn } from './lib/utils';

// Helper to format date
const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

export default function App() {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [authMode, setAuthMode] = useState('login'); // 'login' or 'signup'
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [activeFilter, setActiveFilter] = useState('all'); // 'all', 'my-projects', 'my-drafts'
    const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);

    // User State from Supabase Auth
    const [user, setUser] = useState(null);

    // Form State
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        link: '',
        imageUrl: ''
    });

    // Auth Form State
    const [authFormData, setAuthFormData] = useState({
        email: '',
        password: '',
        name: ''
    });



    // Initialize Supabase Auth and fetch initial data
    useEffect(() => {
        // Check for existing session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null);
            setLoading(false);
        });

        // Listen for auth changes
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });

        return () => subscription.unsubscribe();
    }, []);

    // Fetch projects from Supabase
    useEffect(() => {
        fetchProjects();

        //Subscribe to real-time changes
        const projectsSubscription = supabase
            .channel('projects-channel')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, () => {
                fetchProjects();
            })
            .subscribe();

        return () => {
            projectsSubscription.unsubscribe();
        };
    }, []);

    const fetchProjects = async () => {
        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching projects:', error);
        } else {
            setProducts(data || []);
        }
    };

    // Theme Detection - follows system preference
    useEffect(() => {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

        const updateTheme = (e) => {
            if (e.matches) {
                document.documentElement.classList.add('dark');
            } else {
                document.documentElement.classList.remove('dark');
            }
        };

        // Set initial theme
        updateTheme(mediaQuery);

        // Listen for changes
        mediaQuery.addEventListener('change', updateTheme);

        return () => mediaQuery.removeEventListener('change', updateTheme);
    }, []);

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, imageUrl: reader.result }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleAuth = async (e) => {
        e.preventDefault();
        try {
            if (authMode === 'signup') {
                // Sign up with Supabase
                const { data, error } = await supabase.auth.signUp({
                    email: authFormData.email,
                    password: authFormData.password,
                    options: {
                        data: {
                            name: authFormData.name
                        }
                    }
                });

                if (error) throw error;

                alert('Check your email to confirm your account!');
                setIsAuthModalOpen(false);
                setAuthFormData({ email: '', password: '', name: '' });
            } else {
                // Login with Supabase
                const { data, error } = await supabase.auth.signInWithPassword({
                    email: authFormData.email,
                    password: authFormData.password
                });

                if (error) throw error;

                setIsAuthModalOpen(false);
                setIsModalOpen(true); // Open share project modal after login
                setAuthFormData({ email: '', password: '', name: '' });
            }
        } catch (error) {
            alert(error.message);
        }
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
    };

    const handleShareProject = () => {
        if (!user) {
            setAuthMode('signup');
            setIsAuthModalOpen(true);
        } else {
            navigate('/submit-project');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title || !formData.link || !user) return;

        try {
            const newProject = {
                title: formData.title,
                description: formData.description,
                link: formData.link,
                image_url: formData.imageUrl,
                user_id: user.id,
                user_email: user.email,
                tags: [] // Can be extended later
            };

            const { data, error } = await supabase
                .from('projects')
                .insert([newProject])
                .select();

            if (error) throw error;

            setIsModalOpen(false);
            setFormData({ title: '', description: '', link: '', imageUrl: '' });
            // Projects will be automatically updated via real-time subscription
        } catch (error) {
            alert('Error creating project: ' + error.message);
        }
    };

    const removeProduct = async (id) => {
        try {
            const { error } = await supabase
                .from('projects')
                .delete()
                .eq('id', id)
                .eq('user_id', user?.id); // Only allow users to delete their own projects

            if (error) throw error;
            // Projects will be automatically updated via real-time subscription
        } catch (error) {
            alert('Error deleting project: ' + error.message);
        }
    };

    // Filter products based on search query and active filter
    const filteredProducts = products.filter(product => {
        // 1. Filter by search query
        const query = searchQuery.toLowerCase();
        const matchesSearch = !query ||
            product.title?.toLowerCase().includes(query) ||
            product.description?.toLowerCase().includes(query) ||
            product.tags?.some(tag => tag.toLowerCase().includes(query));

        if (!matchesSearch) return false;

        // 2. Filter by active filter
        if (activeFilter === 'my-projects') {
            return product.user_id === user?.id && product.is_published;
        }
        if (activeFilter === 'my-drafts') {
            return product.user_id === user?.id && !product.is_published;
        }

        // Default: only show published projects from everyone
        return product.is_published;
    });

    return (
        <Routes>
            <Route path="/" element={
                <div className="min-h-screen text-foreground relative overflow-x-hidden font-sans selection:bg-primary/30">
                    <DotGridBackground />

                    {/* Header - TRAE.ai Style */}
                    <header className="sticky top-0 z-50 backdrop-blur-md border-b border-gray-200 dark:border-white/10 bg-background/80">
                        <div className="container mx-auto px-8 h-16 flex items-center justify-between">
                            <div className="flex items-center gap-8">
                                <h1 className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">
                                    VibeLab
                                </h1>
                                <nav className="hidden md:flex items-center gap-6 text-sm">
                                    <a href="#projects" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">Projects</a>
                                    <a href="#community" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">Community</a>
                                </nav>
                            </div>

                            <div className="flex items-center gap-3">
                                {user ? (
                                    <div className="relative">
                                        <button
                                            onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                                            className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 transition-colors group"
                                        >
                                            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary group-hover:bg-primary/30 transition-colors">
                                                {user.user_metadata?.name?.[0] || user.email[0].toUpperCase()}
                                            </div>
                                            <span className="hidden md:block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                {user.user_metadata?.name || user.email.split('@')[0]}
                                            </span>
                                            <ChevronDown size={14} className={cn("text-gray-400 transition-transform duration-200", isUserDropdownOpen && "rotate-180")} />
                                        </button>

                                        <AnimatePresence>
                                            {isUserDropdownOpen && (
                                                <>
                                                    {/* Backdrop for click-away */}
                                                    <div
                                                        className="fixed inset-0 z-10"
                                                        onClick={() => setIsUserDropdownOpen(false)}
                                                    />
                                                    <motion.div
                                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                                        className="absolute right-0 mt-2 w-52 bg-white dark:bg-gray-900 border border-gray-200 dark:border-white/10 rounded-xl shadow-xl z-50 overflow-hidden"
                                                    >
                                                        <div className="p-1.5">
                                                            <div className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                                                Library
                                                            </div>
                                                            <button
                                                                onClick={() => { setActiveFilter('all'); setIsUserDropdownOpen(false); }}
                                                                className={cn(
                                                                    "w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors",
                                                                    activeFilter === 'all' ? "bg-primary/10 text-primary" : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5"
                                                                )}
                                                            >
                                                                <LayoutGrid size={16} />
                                                                Explore Projects
                                                            </button>
                                                            <button
                                                                onClick={() => { setActiveFilter('my-projects'); setIsUserDropdownOpen(false); }}
                                                                className={cn(
                                                                    "w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors",
                                                                    activeFilter === 'my-projects' ? "bg-primary/10 text-primary" : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5"
                                                                )}
                                                            >
                                                                <LayoutIcon size={16} />
                                                                My Projects
                                                            </button>
                                                            <button
                                                                onClick={() => { setActiveFilter('my-drafts'); setIsUserDropdownOpen(false); }}
                                                                className={cn(
                                                                    "w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors",
                                                                    activeFilter === 'my-drafts' ? "bg-primary/10 text-primary" : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5"
                                                                )}
                                                            >
                                                                <FileText size={16} />
                                                                My Drafts
                                                            </button>
                                                        </div>
                                                        <div className="border-t border-gray-100 dark:border-white/10 p-1.5">
                                                            <button
                                                                onClick={handleLogout}
                                                                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                                                            >
                                                                <ExternalLink size={16} className="rotate-180" />
                                                                Log Out
                                                            </button>
                                                        </div>
                                                    </motion.div>
                                                </>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => { setAuthMode('login'); setIsAuthModalOpen(true); }}
                                        className="px-5 py-2 text-sm font-medium bg-primary text-white rounded-lg hover:bg-primary/90 transition-all shadow-sm shadow-primary/20"
                                    >
                                        Log In
                                    </button>
                                )}
                            </div>
                        </div>
                    </header>

                    {/* Hero Section - TRAE.ai Style */}
                    <section className="container mx-auto px-8 pt-24 pb-16 min-h-[85vh] flex items-center relative z-10">
                        <div className="max-w-3xl">
                            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
                                <span className="text-primary dark:text-primary">Create.</span>
                                <br />
                                <span className="text-primary dark:text-primary">Share.</span>
                                <br />
                                <span className="text-primary dark:text-primary block mb-0">Connect.</span>
                                <br />
                                <span className="text-gray-900 dark:text-white press-start-2p-regular tracking-wide">VIBELAB</span>
                            </h1>

                            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-xl">
                                Your space to share projects, discover ideas, and join a community of makers.
                                Whether it's a weekend experiment, a moonshot idea, or a shipped product—this is your space to showcase it to the world.
                            </p>

                            <div className="flex flex-wrap items-center gap-4">
                                <button
                                    onClick={handleShareProject}
                                    className="px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-all flex items-center gap-2"
                                >
                                    <Plus size={20} />
                                    Share My Project
                                </button>
                                <button
                                    onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
                                    className="px-6 py-3 bg-gray-100 dark:bg-white/5 text-gray-900 dark:text-white rounded-lg font-medium hover:bg-gray-200 transition-all border border-gray-200 dark:border-white/10"
                                >
                                    Explore Projects
                                </button>
                            </div>

                            <div className="mt-8 text-sm text-gray-500">
                                <a href="#" className="hover:text-gray-900 dark:text-white transition-colors underline underline-offset-4">
                                    All Creators →
                                </a>
                            </div>
                        </div>
                    </section>

                    {/* Project Showcase */}
                    <ProjectShowcase projects={products.filter(p => p.is_published)} />

                    {/* Projects Section */}
                    <main id="projects" className="container mx-auto px-8 py-16 scroll-mt-20 relative z-10">
                        {/* Search Bar */}
                        <div className="mb-8">
                            <div className="relative max-w-2xl">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search projects by title, description, or tags..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 bg-white dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery('')}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                )}
                            </div>
                            {searchQuery && (
                                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                    Found {filteredProducts.length} {filteredProducts.length === 1 ? 'project' : 'projects'}
                                </p>
                            )}
                        </div>

                        {/* Filter Indicator */}
                        {activeFilter !== 'all' && (
                            <div className="flex items-center gap-2 mb-8 p-1.5 bg-primary/5 border border-primary/20 rounded-xl w-fit">
                                <span className="text-sm font-medium text-primary flex items-center gap-2 px-3 py-1">
                                    {activeFilter === 'my-projects' ? <LayoutIcon size={14} /> : <FileText size={14} />}
                                    Viewing {activeFilter === 'my-projects' ? 'My Published Projects' : 'My Drafts'}
                                </span>
                                <button
                                    onClick={() => setActiveFilter('all')}
                                    className="p-1.5 hover:bg-primary/10 rounded-lg text-primary transition-colors"
                                    title="Close filter"
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        )}

                        <div className="mb-12">
                            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                                {activeFilter === 'all' ? 'Featured Projects' :
                                    activeFilter === 'my-projects' ? 'My Published Projects' : 'My Drafts'}
                            </h2>
                            <p className="text-gray-600 dark:text-gray-400 text-lg max-w-2xl">
                                {activeFilter === 'all' ? 'A collection of projects, experiments, and ideas shipped by the community.' :
                                    activeFilter === 'my-projects' ? 'Projects you have shared with the VibeLab community.' :
                                        'Your project ideas and experiments currently in draft.'}
                            </p>
                        </div>

                        {filteredProducts.length === 0 ? (
                            <div className="text-center py-20 border border-dashed border-gray-200 dark:border-white/10 rounded-2xl bg-gray-50 dark:bg-white/5">
                                <p className="text-muted-foreground">
                                    {searchQuery ? `No projects found matching "${searchQuery}"` : 'No projects shared yet. Be the first.'}
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                <AnimatePresence mode="popLayout">
                                    {filteredProducts.map((product) => (
                                        <motion.div
                                            key={product.id}
                                            layout
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.9 }}
                                            className="group bg-white dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 flex flex-col h-full"
                                        >
                                            {/* Project Image */}
                                            <div className="relative aspect-[16/10] overflow-hidden bg-gray-100 dark:bg-white/5">
                                                {product.images && product.images.length > 0 ? (
                                                    <img
                                                        src={product.images[0]}
                                                        alt={product.title}
                                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                                    />
                                                ) : product.image_url ? (
                                                    <img
                                                        src={product.image_url}
                                                        alt={product.title}
                                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-gray-300 dark:text-white/10">
                                                        <ImageIcon size={48} />
                                                    </div>
                                                )}

                                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-6">
                                                    <a
                                                        href={product.website_link || product.link}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-2 text-white font-medium hover:underline decoration-primary underline-offset-4"
                                                    >
                                                        Visit Project <ExternalLink size={16} />
                                                    </a>
                                                </div>
                                            </div>

                                            <div className="p-6 flex-1 flex flex-col">
                                                <div className="flex justify-between items-start mb-2">
                                                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white group-hover:text-primary transition-colors">
                                                        {product.title}
                                                    </h3>
                                                    {user?.id === product.user_id && (
                                                        <button
                                                            onClick={() => removeProduct(product.id)}
                                                            className="text-gray-400 hover:text-red-500 transition-colors p-1"
                                                            title="Remove Product"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    )}
                                                </div>

                                                <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-3 mb-4 flex-1">
                                                    {product.description}
                                                </p>

                                                <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 pt-4 border-t border-gray-100 dark:border-white/5">
                                                    <div className="flex items-center gap-1.5">
                                                        <Calendar size={12} />
                                                        {formatDate(product.created_at)}
                                                    </div>
                                                    {!product.is_published && (
                                                        <span className="px-2 py-0.5 bg-yellow-100 dark:bg-yellow-500/10 text-yellow-600 dark:text-yellow-500 rounded-full font-medium">
                                                            Draft
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        )}
                    </main>

                    {/* About Section */}
                    <section id="product" className="container mx-auto px-8 py-24 border-t border-white/5 relative z-10">
                        <div className="max-w-4xl">
                            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6">
                                Built for Creators
                            </h2>
                            <div className="space-y-4 text-gray-400 text-lg leading-relaxed">
                                <p>
                                    VibeLab is a creative platform where builders, makers, and dreamers come together to share their projects.
                                    Whether it's a weekend experiment, a moonshot idea, or a shipped product—this is your space to showcase it to the world.
                                </p>
                                <p>
                                    We believe in the power of sharing works-in-progress, celebrating small wins, and learning from each other's journeys.
                                    Every project tells a story, and we're here to amplify yours.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Features Section */}
                    <section className="container mx-auto px-8 py-24 relative z-10">
                        <div className="max-w-5xl">
                            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-12">
                                Why VibeLab?
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                <div className="space-y-3">
                                    <div className="text-3xl">🚀</div>
                                    <h3 className="text-xl font-semibold text-primary">Ship Fast</h3>
                                    <p className="text-gray-400 leading-relaxed">
                                        No complexity. Just add your project, share the link, and let the world see what you're building.
                                    </p>
                                </div>
                                <div className="space-y-3">
                                    <div className="text-3xl">💡</div>
                                    <h3 className="text-xl font-semibold text-primary">Get Inspired</h3>
                                    <p className="text-gray-400 leading-relaxed">
                                        Browse through a diverse collection of projects and discover what others are creating right now.
                                    </p>
                                </div>
                                <div className="space-y-3">
                                    <div className="text-3xl">🌟</div>
                                    <h3 className="text-xl font-semibold text-primary">Build Community</h3>
                                    <p className="text-gray-400 leading-relaxed">
                                        Connect with like-minded creators and grow together in a supportive environment.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* CTA Section */}
                    <section id="community" className="container mx-auto px-8 py-24 border-t border-white/5 relative z-10">
                        <div className="max-w-3xl">
                            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6">
                                Join the Movement
                            </h2>
                            <p className="text-gray-400 text-lg mb-8">
                                Start sharing your projects today and become part of a growing community of builders.
                            </p>
                            <button
                                onClick={handleShareProject}
                                className="px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-all inline-flex items-center gap-2"
                            >
                                <Plus size={20} />
                                Share Your First Project
                            </button>
                        </div>
                    </section>

                    {/* Footer */}
                    <footer className="container mx-auto px-8 py-12 border-t border-white/5 mt-12 relative z-10">
                        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                            <div>
                                <div className="text-lg font-bold text-gray-900 dark:text-white mb-2">VibeLab</div>
                                <p className="text-sm text-gray-500">Built with ❤️ by creators, for creators</p>
                            </div>
                            <div className="flex gap-8 text-sm">
                                <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">Product</a>
                                <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">Projects</a>
                                <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">Community</a>
                                <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">Support</a>
                            </div>
                        </div>
                        <div className="mt-8 pt-8 border-t border-white/5 text-sm text-gray-500">
                            © 2026 VibeLab. All rights reserved.
                        </div>
                    </footer>

                    {/* Auth Modal */}
                    <AnimatePresence>
                        {isAuthModalOpen && (
                            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    onClick={() => setIsAuthModalOpen(false)}
                                    className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                                />

                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                                    className="relative w-full max-w-md bg-[#0a0a0a] border border-gray-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden"
                                >
                                    <div className="p-8">
                                        <div className="text-center mb-8">
                                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                                                {authMode === 'login' ? 'Welcome Back' : 'Join VibeLab'}
                                            </h2>
                                            <p className="text-gray-400 text-sm">
                                                {authMode === 'login'
                                                    ? 'Log in to share your projects'
                                                    : 'Create an account to start sharing'}
                                            </p>
                                        </div>

                                        <form onSubmit={handleAuth} className="space-y-4">
                                            {authMode === 'signup' && (
                                                <div className="space-y-2">
                                                    <label className="text-sm font-medium text-gray-300">Name</label>
                                                    <input
                                                        type="text"
                                                        required
                                                        value={authFormData.name}
                                                        onChange={e => setAuthFormData({ ...authFormData, name: e.target.value })}
                                                        placeholder="Your name"
                                                        className="w-full bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-gray-500"
                                                    />
                                                </div>
                                            )}

                                            <div className="space-y-2">
                                                <label className="text-sm font-medium text-gray-300">Email</label>
                                                <input
                                                    type="email"
                                                    required
                                                    value={authFormData.email}
                                                    onChange={e => setAuthFormData({ ...authFormData, email: e.target.value })}
                                                    placeholder="you@example.com"
                                                    className="w-full bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-gray-500"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-sm font-medium text-gray-300">Password</label>
                                                <input
                                                    type="password"
                                                    required
                                                    value={authFormData.password}
                                                    onChange={e => setAuthFormData({ ...authFormData, password: e.target.value })}
                                                    placeholder="••••••••"
                                                    className="w-full bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-gray-500"
                                                />
                                            </div>

                                            <button
                                                type="submit"
                                                className="w-full px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-all mt-6"
                                            >
                                                {authMode === 'login' ? 'Log In' : 'Sign Up'}
                                            </button>
                                        </form>

                                        <div className="mt-6 text-center">
                                            <button
                                                onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
                                                className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                                            >
                                                {authMode === 'login'
                                                    ? "Don't have an account? Sign up"
                                                    : 'Already have an account? Log in'}
                                            </button>
                                        </div>

                                        <button
                                            onClick={() => setIsAuthModalOpen(false)}
                                            className="absolute top-4 right-4 p-2 hover:bg-white/5 rounded-full transition-colors"
                                        >
                                            <X size={20} className="text-gray-400" />
                                        </button>
                                    </div>
                                </motion.div>
                            </div>
                        )}
                    </AnimatePresence>
                </div >
            } />
            < Route path="/submit-project" element={< SubmitProject user={user} />} />
        </Routes >
    );
}
