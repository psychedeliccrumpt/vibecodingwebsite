import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Upload, Image as ImageIcon, Link as LinkIcon, Plus } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import DotGridBackground from '../components/DotGridBackground';

export default function SubmitProject({ user }) {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        story: '',
        website_link: '',
        app_store_link: '',
        is_published: true
    });
    const [images, setImages] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [loading, setLoading] = useState(false);

    const handleImageUpload = (e) => {
        const files = Array.from(e.target.files);
        if (images.length + files.length > 5) {
            alert('You can only upload up to 5 images');
            return;
        }

        files.forEach(file => {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreviews(prev => [...prev, reader.result]);
                setImages(prev => [...prev, reader.result]);
            };
            reader.readAsDataURL(file);
        });
    };

    const removeImage = (index) => {
        setImagePreviews(prev => prev.filter((_, i) => i !== index));
        setImages(prev => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title || !formData.description) {
            alert('Please fill in title and description');
            return;
        }

        if (images.length === 0) {
            alert('Please upload at least one image');
            return;
        }

        setLoading(true);
        try {
            const newProject = {
                title: formData.title,
                description: formData.description,
                story: formData.story,
                images: images,
                website_link: formData.website_link,
                app_store_link: formData.app_store_link,
                is_published: formData.is_published,
                user_id: user.id,
                user_email: user.email,
                tags: []
            };

            const { data, error } = await supabase
                .from('projects')
                .insert([newProject])
                .select();

            if (error) throw error;

            alert(formData.is_published ? 'Project published successfully!' : 'Project saved as draft!');
            navigate('/');
        } catch (error) {
            alert('Error creating project: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background text-foreground relative">
            <DotGridBackground />

            {/* Header */}
            <header className="sticky top-0 z-50 backdrop-blur-md border-b border-gray-200 dark:border-white/10 bg-background/80">
                <div className="container mx-auto px-8 h-16 flex items-center justify-between">
                    <button
                        onClick={() => navigate('/')}
                        className="text-2xl font-bold press-start-2p-regular text-primary"
                    >
                        VIBELAB
                    </button>
                    <button
                        onClick={() => navigate('/')}
                        className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                    >
                        <X size={24} />
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="container mx-auto px-8 py-12 max-w-4xl relative z-10">
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                        Share Your Project
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400">
                        Showcase your work to the VibeLab community. Share your creative journey and inspire others.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Project Title */}
                    <div>
                        <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                            Project Title *
                        </label>
                        <input
                            type="text"
                            required
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            placeholder="Enter your project name"
                            className="w-full px-4 py-3 bg-white dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
                        />
                    </div>

                    {/* Short Description */}
                    <div>
                        <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                            Short Description *
                        </label>
                        <textarea
                            required
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="A brief description of your project (1-2 sentences)"
                            rows={3}
                            className="w-full px-4 py-3 bg-white dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary resize-none"
                        />
                    </div>

                    {/* Product Story */}
                    <div>
                        <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                            Your Story
                        </label>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                            What inspired you to create this? Share the journey, challenges, and wins behind your project.
                        </p>
                        <textarea
                            value={formData.story}
                            onChange={(e) => setFormData({ ...formData, story: e.target.value })}
                            placeholder="Tell us about your creative process, what problems you solved, or what you learned..."
                            rows={6}
                            maxLength={2000}
                            className="w-full px-4 py-3 bg-white dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary resize-none"
                        />
                        <div className="text-right text-sm text-gray-500 mt-1">
                            {formData.story.length}/2000 characters
                        </div>
                    </div>

                    {/* Images Upload */}
                    <div>
                        <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                            Project Images * (up to 5)
                        </label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                            {imagePreviews.map((preview, index) => (
                                <div key={index} className="relative aspect-video bg-gray-100 dark:bg-black/40 rounded-xl overflow-hidden border border-gray-200 dark:border-white/10">
                                    <img src={preview} alt={`Preview ${index + 1}`} className="w-full h-full object-cover" />
                                    <button
                                        type="button"
                                        onClick={() => removeImage(index)}
                                        className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                                    >
                                        <X size={16} />
                                    </button>
                                    {index === 0 && (
                                        <div className="absolute bottom-2 left-2 px-2 py-1 bg-primary text-white text-xs rounded">
                                            Primary
                                        </div>
                                    )}
                                </div>
                            ))}
                            {imagePreviews.length < 5 && (
                                <label className="aspect-video bg-gray-50 dark:bg-black/20 border-2 border-dashed border-gray-300 dark:border-white/20 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors">
                                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                                    <span className="text-sm text-gray-600 dark:text-gray-400">Upload Image</span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        onChange={handleImageUpload}
                                        className="hidden"
                                    />
                                </label>
                            )}
                        </div>
                    </div>

                    {/* Links */}
                    <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                                <LinkIcon size={16} className="inline mr-1" />
                                Website / Demo Link
                            </label>
                            <input
                                type="url"
                                value={formData.website_link}
                                onChange={(e) => setFormData({ ...formData, website_link: e.target.value })}
                                placeholder="https://yourproject.com"
                                className="w-full px-4 py-3 bg-white dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                                <LinkIcon size={16} className="inline mr-1" />
                                App Store Link
                            </label>
                            <input
                                type="url"
                                value={formData.app_store_link}
                                onChange={(e) => setFormData({ ...formData, app_store_link: e.target.value })}
                                placeholder="https://apps.apple.com/..."
                                className="w-full px-4 py-3 bg-white dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
                            />
                        </div>
                    </div>

                    {/* Publish Toggle */}
                    <div className="flex items-center justify-between p-6 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/10">
                        <div>
                            <h3 className="font-medium text-gray-900 dark:text-white">Publish Status</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                {formData.is_published ? 'Your project will be visible to everyone' : 'Save as draft - only you can see it'}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setFormData({ ...formData, is_published: !formData.is_published })}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${formData.is_published ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'
                                }`}
                        >
                            <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.is_published ? 'translate-x-6' : 'translate-x-1'
                                    }`}
                            />
                        </button>
                    </div>

                    {/* Submit Buttons */}
                    <div className="flex gap-4">
                        <button
                            type="button"
                            onClick={() => navigate('/')}
                            className="flex-1 px-6 py-3 bg-gray-100 dark:bg-white/5 text-gray-900 dark:text-white rounded-lg font-medium hover:bg-gray-200 dark:hover:bg-white/10 transition-all border border-gray-200 dark:border-white/10"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Submitting...' : (formData.is_published ? 'Publish Project' : 'Save as Draft')}
                        </button>
                    </div>
                </form>
            </main>
        </div>
    );
}
