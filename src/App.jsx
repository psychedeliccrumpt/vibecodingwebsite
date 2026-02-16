import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, ExternalLink, Trash2, Calendar, Link as LinkIcon, Image as ImageIcon } from 'lucide-react';
import DotGridBackground from './components/DotGridBackground';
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
    const [products, setProducts] = useState(() => {
        const saved = localStorage.getItem('vibelab-products');
        return saved ? JSON.parse(saved) : [];
    });
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [authMode, setAuthMode] = useState('login'); // 'login' or 'signup'

    // User State
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('vibelab-user');
        return savedUser ? JSON.parse(savedUser) : null;
    });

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

    useEffect(() => {
        localStorage.setItem('vibelab-products', JSON.stringify(products));
    }, [products]);

    useEffect(() => {
        if (user) {
            localStorage.setItem('vibelab-user', JSON.stringify(user));
        } else {
            localStorage.removeItem('vibelab-user');
        }
    }, [user]);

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

    const handleAuth = (e) => {
        e.preventDefault();
        if (authMode === 'signup') {
            // Sign up
            const newUser = {
                email: authFormData.email,
                name: authFormData.name,
                id: Date.now().toString()
            };
            setUser(newUser);
            setIsAuthModalOpen(false);
            setIsModalOpen(true); // Open share project modal after signup
            setAuthFormData({ email: '', password: '', name: '' });
        } else {
            // Login (simplified - just check if email exists)
            const newUser = {
                email: authFormData.email,
                name: authFormData.email.split('@')[0],
                id: Date.now().toString()
            };
            setUser(newUser);
            setIsAuthModalOpen(false);
            setIsModalOpen(true); // Open share project modal after login
            setAuthFormData({ email: '', password: '', name: '' });
        }
    };

    const handleLogout = () => {
        setUser(null);
    };

    const handleShareProject = () => {
        if (!user) {
            setAuthMode('signup');
            setIsAuthModalOpen(true);
        } else {
            setIsModalOpen(true);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.title || !formData.link) return;

        const newProduct = {
            id: Date.now().toString(),
            ...formData,
            createdAt: new Date().toISOString(),
            author: user?.name || 'Anonymous'
        };

        setProducts(prev => [newProduct, ...prev]);
        setIsModalOpen(false);
        setFormData({ title: '', description: '', link: '', imageUrl: '' });
    };

    const removeProduct = (id) => {
        setProducts(prev => prev.filter(p => p.id !== id));
    };

    return (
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
                            <a href="#product" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white dark:text-white transition-colors">Product</a>
                            <a href="#projects" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white dark:text-white transition-colors">Projects</a>
                            <a href="#community" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white dark:text-white transition-colors">Community</a>
                        </nav>
                    </div>

                    <div className="flex items-center gap-3">
                        {user ? (
                            <>
                                <span className="hidden md:block text-sm text-gray-600">{user.email}</span>
                                <button
                                    onClick={handleLogout}
                                    className="hidden md:block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white dark:text-white transition-colors"
                                >
                                    Log Out
                                </button>
                            </>
                        ) : (
                            <button
                                onClick={() => { setAuthMode('login'); setIsAuthModalOpen(true); }}
                                className="hidden md:block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white dark:text-white transition-colors"
                            >
                                Log In
                            </button>
                        )}
                        <button
                            onClick={handleShareProject}
                            className="px-5 py-2 text-sm font-medium bg-primary text-white rounded-lg hover:bg-primary/90 transition-all"
                        >
                            Get Started
                        </button>
                    </div>
                </div>
            </header>

            {/* Hero Section - TRAE.ai Style */}
            <section className="container mx-auto px-8 pt-24 pb-16 min-h-[85vh] flex items-center">
                <div className="max-w-3xl">
                    <div className="mb-6 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10">
                        <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                        <span className="text-xs text-gray-600">VibeLab turns one on January 30</span>
                    </div>

                    <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
                        <span className="text-gray-900 dark:text-white">The Creative Hub</span>
                        <br />
                        <span className="text-gray-500">Ship Faster with</span>
                        <br />
                        <span className="text-gray-900 dark:text-white retro-heading tracking-wide">VIBELAB</span>
                    </h1>

                    <p className="text-lg text-gray-600 mb-8 max-w-xl">
                        Understand. Execute. Deliver.<br />
                        Trust in your AI. A platform where builders who can independently build amazing projects.
                    </p>

                    <div className="flex flex-wrap items-center gap-4">
                        <button
                            onClick={handleShareProject}
                            className="px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-all flex items-center gap-2"
                        >
                            <Plus size={20} />
                            Share Your Project
                        </button>
                        <button className="px-6 py-3 bg-gray-100 dark:bg-white/5 text-gray-900 dark:text-white dark:text-white rounded-lg font-medium hover:bg-gray-200 transition-all border border-gray-200 dark:border-white/10">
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

            {/* Projects Section */}
            <main id="projects" className="container mx-auto px-8 py-16">
                <div className="mb-12">
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                        Featured Projects
                    </h2>
                    <p className="text-gray-400 text-lg">
                        A collection of projects, experiments, and ideas shipped by the community.
                    </p>
                </div>

                {products.length === 0 ? (
                    <div className="text-center py-20 border border-dashed border-gray-200 dark:border-white/10 rounded-2xl bg-gray-50 dark:bg-white/5">
                        <p className="text-muted-foreground">No projects shared yet. Be the first.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <AnimatePresence>
                            {products.map((product) => (
                                <motion.div
                                    key={product.id}
                                    layout
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="group relative bg-white dark:bg-black/40 border border-gray-200 dark:border-white/10 shadow-sm rounded-2xl overflow-hidden hover:border-primary/30 transition-colors duration-500 flex flex-col"
                                >
                                    {/* Image Area */}
                                    <div className="aspect-video bg-black/50 relative overflow-hidden">
                                        {product.imageUrl ? (
                                            <img
                                                src={product.imageUrl}
                                                alt={product.title}
                                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground/30 gap-2">
                                                <ImageIcon size={32} />
                                                <span className="text-sm">No Preview</span>
                                            </div>
                                        )}

                                        {/* Hover Overlay */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                                            <a
                                                href={product.link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-2 text-white font-medium hover:underline decoration-primary underline-offset-4"
                                            >
                                                Visit Project <ExternalLink size={16} />
                                            </a>
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="p-6 flex-1 flex flex-col">
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="text-xl font-semibold text-white group-hover:text-primary transition-colors">
                                                {product.title}
                                            </h3>
                                            <button
                                                onClick={() => removeProduct(product.id)}
                                                className="text-muted-foreground/50 hover:text-red-400 transition-colors p-1"
                                                title="Remove Product"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>

                                        <p className="text-muted-foreground text-sm line-clamp-3 mb-4 flex-1">
                                            {product.description}
                                        </p>

                                        <div className="flex items-center gap-3 text-xs text-muted-foreground/60 pt-4 border-t border-white/5">
                                            <div className="flex items-center gap-1.5">
                                                <Calendar size={12} />
                                                {formatDate(product.createdAt)}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </main>

            {/* About Section */}
            <section id="product" className="container mx-auto px-8 py-24 border-t border-white/5">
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
            <section className="container mx-auto px-8 py-24">
                <div className="max-w-5xl">
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-12">
                        Why VibeLab?
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="space-y-3">
                            <div className="text-3xl">🚀</div>
                            <h3 className="text-xl font-semibold text-white">Ship Fast</h3>
                            <p className="text-gray-400 leading-relaxed">
                                No complexity. Just add your project, share the link, and let the world see what you're building.
                            </p>
                        </div>
                        <div className="space-y-3">
                            <div className="text-3xl">💡</div>
                            <h3 className="text-xl font-semibold text-white">Get Inspired</h3>
                            <p className="text-gray-400 leading-relaxed">
                                Browse through a diverse collection of projects and discover what others are creating right now.
                            </p>
                        </div>
                        <div className="space-y-3">
                            <div className="text-3xl">🌟</div>
                            <h3 className="text-xl font-semibold text-white">Build Community</h3>
                            <p className="text-gray-400 leading-relaxed">
                                Connect with like-minded creators and grow together in a supportive environment.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section id="community" className="container mx-auto px-8 py-24 border-t border-white/5">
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
            <footer className="container mx-auto px-8 py-12 border-t border-white/5 mt-12">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div>
                        <div className="text-lg font-bold text-gray-900 dark:text-white mb-2">VibeLab</div>
                        <p className="text-sm text-gray-500">Built with ❤️ by creators, for creators</p>
                    </div>
                    <div className="flex gap-8 text-sm">
                        <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white dark:text-white transition-colors">Product</a>
                        <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white dark:text-white transition-colors">Projects</a>
                        <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white dark:text-white transition-colors">Community</a>
                        <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white dark:text-white transition-colors">Support</a>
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
                                        className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white dark:text-white transition-colors"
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

            {/* Upload Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsModalOpen(false)}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        />

                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-lg bg-background border border-gray-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden"
                        >
                            <div className="p-6 border-b border-white/5 flex justify-between items-center">
                                <h3 className="text-xl font-semibold">Share Your Project</h3>
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="p-2 hover:bg-white/5 rounded-full transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">Project Name</label>
                                    <input
                                        type="text"
                                        required
                                        maxLength={50}
                                        value={formData.title}
                                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                                        placeholder="e.g. AI Task Manager"
                                        className="w-full bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-muted-foreground/30"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">The Idea (Description)</label>
                                    <textarea
                                        required
                                        rows={4}
                                        maxLength={300}
                                        value={formData.description}
                                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                                        placeholder="What's the story behind this? Why did you build it?"
                                        className="w-full bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-muted-foreground/30 resize-none"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">Link</label>
                                    <div className="relative">
                                        <LinkIcon size={16} className="absolute left-4 top-3 text-muted-foreground/50" />
                                        <input
                                            type="url"
                                            required
                                            value={formData.link}
                                            onChange={e => setFormData({ ...formData, link: e.target.value })}
                                            placeholder="https://..."
                                            className="w-full bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg pl-10 pr-4 py-2.5 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-muted-foreground/30"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">Cover Image</label>
                                    <div className="border border-dashed border-white/20 rounded-lg p-6 text-center hover:bg-white/5 transition-colors cursor-pointer relative group">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageUpload}
                                            className="absolute inset-0 opacity-0 cursor-pointer"
                                        />
                                        <div className="flex flex-col items-center gap-2">
                                            {formData.imageUrl ? (
                                                <div className="relative w-full aspect-video rounded overflow-hidden">
                                                    <img src={formData.imageUrl} className="w-full h-full object-cover" />
                                                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <span className="text-xs">Click to change</span>
                                                    </div>
                                                </div>
                                            ) : (
                                                <>
                                                    <ImageIcon className="text-muted-foreground group-hover:text-primary transition-colors" />
                                                    <span className="text-xs text-muted-foreground">Click to upload or drag and drop</span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 flex justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setIsModalOpen(false)}
                                        className="px-4 py-2 rounded-lg hover:bg-white/5 text-sm font-medium transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
                                    >
                                        Publish Project
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
