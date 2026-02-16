import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function ProjectShowcase({ projects }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isAutoPlaying, setIsAutoPlaying] = useState(true);

    // Show only first 5 projects in showcase
    const showcaseProjects = projects.slice(0, 5);

    useEffect(() => {
        if (!isAutoPlaying || showcaseProjects.length === 0) return;

        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % showcaseProjects.length);
        }, 5000); // Auto-advance every 5 seconds

        return () => clearInterval(interval);
    }, [isAutoPlaying, showcaseProjects.length]);

    const goToNext = () => {
        setCurrentIndex((prev) => (prev + 1) % showcaseProjects.length);
        setIsAutoPlaying(false);
    };

    const goToPrev = () => {
        setCurrentIndex((prev) => (prev - 1 + showcaseProjects.length) % showcaseProjects.length);
        setIsAutoPlaying(false);
    };

    if (showcaseProjects.length === 0) {
        return null;
    }

    const currentProject = showcaseProjects[currentIndex];

    return (
        <section className="container mx-auto px-8 py-16 border-b border-gray-200 dark:border-white/10">
            <div className="mb-8">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                    Highlight of the week
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                    Highlighting the best projects from our community
                </p>
            </div>

            <div className="relative">
                {/* Main Showcase Card */}
                <div className="bg-gradient-to-br from-primary/5 to-primary/10 dark:from-primary/10 dark:to-primary/20 rounded-2xl p-8 md:p-12 border border-primary/20">
                    <div className="grid md:grid-cols-2 gap-8 items-center">
                        {/* Project Image */}
                        <div className="relative aspect-video bg-white dark:bg-black/40 rounded-xl overflow-hidden border border-gray-200 dark:border-white/10">
                            {currentProject.image_url ? (
                                <img
                                    src={currentProject.image_url}
                                    alt={currentProject.title}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-400">
                                    <span className="text-6xl">📦</span>
                                </div>
                            )}
                        </div>

                        {/* Project Info */}
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
                                    {currentProject.title}
                                </h3>
                                <p className="text-gray-600 dark:text-gray-400 text-lg line-clamp-3">
                                    {currentProject.description}
                                </p>
                            </div>

                            {currentProject.tags && currentProject.tags.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                    {currentProject.tags.slice(0, 4).map((tag, idx) => (
                                        <span
                                            key={idx}
                                            className="px-3 py-1 bg-primary/10 text-primary text-sm rounded-full border border-primary/20"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            )}

                            <div className="flex items-center gap-4 pt-4">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                                        <span className="text-sm">👤</span>
                                    </div>
                                    <span className="text-sm text-gray-600 dark:text-gray-400">
                                        {currentProject.user_email || 'Anonymous'}
                                    </span>
                                </div>
                                {currentProject.link && (
                                    <a
                                        href={currentProject.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-all"
                                    >
                                        View Project →
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Navigation Controls */}
                {showcaseProjects.length > 1 && (
                    <>
                        <button
                            onClick={goToPrev}
                            className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white dark:bg-black/60 border border-gray-200 dark:border-white/10 rounded-full flex items-center justify-center hover:bg-gray-50 dark:hover:bg-white/10 transition-colors shadow-lg"
                            aria-label="Previous project"
                        >
                            <ChevronLeft className="w-5 h-5 text-gray-700 dark:text-white" />
                        </button>
                        <button
                            onClick={goToNext}
                            className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white dark:bg-black/60 border border-gray-200 dark:border-white/10 rounded-full flex items-center justify-center hover:bg-gray-50 dark:hover:bg-white/10 transition-colors shadow-lg"
                            aria-label="Next project"
                        >
                            <ChevronRight className="w-5 h-5 text-gray-700 dark:text-white" />
                        </button>
                    </>
                )}

                {/* Dots Indicator */}
                {showcaseProjects.length > 1 && (
                    <div className="flex justify-center gap-2 mt-6">
                        {showcaseProjects.map((_, idx) => (
                            <button
                                key={idx}
                                onClick={() => {
                                    setCurrentIndex(idx);
                                    setIsAutoPlaying(false);
                                }}
                                className={`w-2 h-2 rounded-full transition-all ${idx === currentIndex
                                    ? 'bg-primary w-8'
                                    : 'bg-gray-300 dark:bg-gray-600'
                                    }`}
                                aria-label={`Go to project ${idx + 1}`}
                            />
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
