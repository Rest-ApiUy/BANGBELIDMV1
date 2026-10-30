<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="dark">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>BangBeliDM - Admin Workspace</title>
    
    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.bunny.net">
    <link href="https://fonts.bunny.net/css?family=inter:300,400,500,600,700&display=swap" rel="stylesheet" />
    
    <!-- Tailwind CSS (via CDN for standalone styling of the landing page, as it might not be in the build) -->
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            darkMode: 'class',
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Inter', 'sans-serif'],
                    },
                    colors: {
                        primary: {
                            DEFAULT: '#6366F1',
                            50: '#EEF2FF',
                            500: '#6366F1',
                            900: '#312E81',
                        },
                        cta: '#8B5CF6',
                        mcgg: '#7C5DFA', // Magic Purple McGogoy
                        surface: 'rgba(255,255,255,0.03)',
                        surfaceHover: 'rgba(255,255,255,0.08)',
                    },
                    animation: {
                        'blob': 'blob 7s infinite',
                        'fade-in-up': 'fadeInUp 0.8s ease-out forwards',
                    },
                    keyframes: {
                        blob: {
                            '0%': { transform: 'translate(0px, 0px) scale(1)' },
                            '33%': { transform: 'translate(30px, -50px) scale(1.1)' },
                            '66%': { transform: 'translate(-20px, 20px) scale(0.9)' },
                            '100%': { transform: 'translate(0px, 0px) scale(1)' },
                        },
                        fadeInUp: {
                            '0%': { opacity: '0', transform: 'translateY(20px)' },
                            '100%': { opacity: '1', transform: 'translateY(0)' },
                        }
                    }
                }
            }
        }
    </script>
    <style>
        body {
            font-family: 'Inter', sans-serif;
            background-color: #0A0A0B; /* Deep dark background */
            color: #E2E8F0;
            overflow-x: hidden;
        }
        .glass-panel {
            background: rgba(15, 15, 20, 0.6);
            backdrop-filter: blur(16px);
            -webkit-backdrop-filter: blur(16px);
            border: 1px solid rgba(255, 255, 255, 0.08);
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        }
    </style>
</head>
<body class="antialiased min-h-screen flex flex-col relative selection:bg-primary-500 selection:text-white">

    <!-- Background Effects -->
    <div class="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div class="absolute top-[-10%] left-[-10%] w-96 h-96 bg-primary-900/40 rounded-full mix-blend-screen filter blur-3xl opacity-50 animate-blob"></div>
        <div class="absolute top-[20%] right-[-10%] w-96 h-96 bg-cta/20 rounded-full mix-blend-screen filter blur-3xl opacity-50 animate-blob" style="animation-delay: 2s"></div>
        <div class="absolute bottom-[-20%] left-[20%] w-96 h-96 bg-mcgg/20 rounded-full mix-blend-screen filter blur-3xl opacity-50 animate-blob" style="animation-delay: 4s"></div>
        <div class="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay"></div>
    </div>

    <!-- Navigation -->
    <nav class="relative z-10 w-full px-6 py-4 flex justify-between items-center border-b border-white/5 bg-black/20 backdrop-blur-md">
        <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-cta flex items-center justify-center shadow-lg shadow-primary-500/20">
                <svg class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
            </div>
            <span class="text-white font-bold tracking-wide text-lg">BangBeliDM <span class="text-primary-500 font-medium text-sm">Workspace</span></span>
        </div>
        <div>
            @if (Route::has('login'))
                <div class="flex items-center gap-4">
                    @auth
                        <a href="{{ url('/admin') }}" class="text-sm font-medium text-gray-300 hover:text-white transition-colors">Dashboard</a>
                    @else
                        <a href="{{ url('/admin/login') }}" class="text-sm font-medium text-gray-300 hover:text-white transition-colors">Admin Login</a>
                    @endauth
                </div>
            @endif
        </div>
    </nav>

    <!-- Main Content -->
    <main class="relative z-10 flex-grow flex items-center justify-center p-6">
        <div class="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center animate-fade-in-up">
            
            <!-- Left: Hero Text -->
            <div class="flex flex-col gap-6 pr-0 md:pr-8">
                <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-900/30 border border-primary-500/20 w-max mb-2">
                    <span class="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                    <span class="text-xs font-semibold text-primary-500 uppercase tracking-wider">System Online</span>
                </div>
                <h1 class="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight tracking-tight">
                    Centralized <br />
                    <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-cta">Management</span> <br />
                    Hub.
                </h1>
                <p class="text-gray-400 text-lg leading-relaxed max-w-lg">
                    Secure access to the BangBeliDM e-commerce engine and McGogoy Joki control center. Monitor transactions, manage workers, and scale your operations from one unified interface.
                </p>
                <div class="flex items-center gap-4 mt-4">
                    <a href="/admin" class="group relative px-6 py-3 rounded-lg bg-white text-black font-semibold text-sm hover:bg-gray-100 transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_25px_rgba(255,255,255,0.2)] flex items-center gap-2">
                        Enter Core Admin
                        <svg class="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                    </a>
                </div>
            </div>

            <!-- Right: Bento Grid Portals -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                <!-- Core Admin Portal -->
                <a href="/admin" class="glass-panel p-6 rounded-2xl flex flex-col gap-4 group hover:bg-surfaceHover transition-all duration-300 transform hover:-translate-y-1">
                    <div class="w-12 h-12 rounded-xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center text-primary-500 group-hover:scale-110 transition-transform">
                        <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                        </svg>
                    </div>
                    <div>
                        <h3 class="text-white font-bold text-lg mb-1">BangBeliDM Core</h3>
                        <p class="text-gray-400 text-sm leading-relaxed">Main e-commerce panel. Manage products, orders, users, and Digiflazz integrations.</p>
                    </div>
                    <div class="mt-auto pt-4 flex items-center text-primary-500 text-sm font-medium">
                        Access Panel 
                        <svg class="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
                    </div>
                </a>

                <!-- McGogoy Admin Portal -->
                <a href="/mcgg" class="glass-panel p-6 rounded-2xl flex flex-col gap-4 group hover:bg-surfaceHover transition-all duration-300 transform hover:-translate-y-1">
                    <div class="w-12 h-12 rounded-xl bg-mcgg/10 border border-mcgg/20 flex items-center justify-center text-mcgg group-hover:scale-110 transition-transform">
                        <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4" />
                        </svg>
                    </div>
                    <div>
                        <h3 class="text-white font-bold text-lg mb-1">McGogoy Joki</h3>
                        <p class="text-gray-400 text-sm leading-relaxed">Dedicated workspace for Mobile Legends Joki workers, orders, and leaderboard stats.</p>
                    </div>
                    <div class="mt-auto pt-4 flex items-center text-mcgg text-sm font-medium">
                        Access Panel 
                        <svg class="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
                    </div>
                </a>

                <!-- API Docs or Quick Stats -->
                <div class="glass-panel p-6 rounded-2xl flex flex-col justify-center sm:col-span-2 relative overflow-hidden group">
                    <div class="absolute right-0 top-0 w-32 h-full bg-gradient-to-l from-primary-900/20 to-transparent pointer-events-none"></div>
                    <h3 class="text-gray-300 font-semibold text-sm uppercase tracking-widest mb-4">System Status</h3>
                    
                    <div class="grid grid-cols-3 gap-4">
                        <div>
                            <p class="text-gray-500 text-xs mb-1">API Endpoint</p>
                            <p class="text-white font-mono text-sm flex items-center gap-2">
                                <span class="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                                /api/v1
                            </p>
                        </div>
                        <div>
                            <p class="text-gray-500 text-xs mb-1">Database</p>
                            <p class="text-white font-mono text-sm flex items-center gap-2">
                                <span class="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                                Connected
                            </p>
                        </div>
                        <div>
                            <p class="text-gray-500 text-xs mb-1">Queue Worker</p>
                            <p class="text-white font-mono text-sm flex items-center gap-2">
                                <span class="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                                Active
                            </p>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    </main>

    <!-- Footer -->
    <footer class="relative z-10 w-full p-6 text-center text-gray-500 text-sm border-t border-white/5 bg-black/20 backdrop-blur-md">
        &copy; {{ date('Y') }} BangBeliDM. All rights reserved. Highly classified admin area.
    </footer>

</body>
</html>