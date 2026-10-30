'use client';
import { Package, User, Wallet, Rocket, CheckCircle, ChevronRight } from 'lucide-react';

const steps = [
  {
    number: 1,
    icon: Package,
    title: 'Pilih Paket',
    description: 'Pilih paket joki yang sesuai dengan target rank kamu.',
    color: 'from-violet-500 to-purple-500',
    bgColor: 'from-violet-500/20 to-purple-500/20',
  },
  {
    number: 2,
    icon: User,
    title: 'Isi Data Akun',
    description: 'Masukkan data login akun MLBB/MCGG kamu dengan aman.',
    color: 'from-blue-500 to-cyan-500',
    bgColor: 'from-blue-500/20 to-cyan-500/20',
  },
  {
    number: 3,
    icon: Wallet,
    title: 'Bayar',
    description: 'Bayar via QRIS, Transfer Bank, E-Wallet, atau Saldo BTOKEN.',
    color: 'from-emerald-500 to-green-500',
    bgColor: 'from-emerald-500/20 to-green-500/20',
  },
  {
    number: 4,
    icon: Rocket,
    title: 'Joki Dimulai',
    description: 'Tim McGogoy langsung mengerjakan pesananmu setelah pembayaran terkonfirmasi.',
    color: 'from-amber-500 to-orange-500',
    bgColor: 'from-amber-500/20 to-orange-500/20',
  },
  {
    number: 5,
    icon: CheckCircle,
    title: 'Selesai!',
    description: 'Rank naik! Bukti screenshot dikirim langsung ke kamu.',
    color: 'from-pink-500 to-rose-500',
    bgColor: 'from-pink-500/20 to-rose-500/20',
  },
];

export default function ModernHowItWorks() {
  return (
    <section className="relative py-20 bg-slate-900" id="cara-order">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-black mb-4">
            <span className="bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
              Cara{' '}
            </span>
            <span className="bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">
              Order Joki
            </span>
          </h2>
          <p className="text-slate-400 text-lg">
            Proses mudah, cepat, dan aman
          </p>
        </div>

        {/* Desktop: Horizontal Steps */}
        <div className="hidden lg:block">
          <div className="relative">
            {/* Connection Lines */}
            <div className="absolute top-16 left-0 right-0 flex items-center justify-between px-24">
              {steps.slice(0, -1).map((_, index) => (
                <div
                  key={index}
                  className="flex-1 h-0.5 bg-gradient-to-r from-violet-500/30 to-purple-500/30"
                  style={{
                    marginLeft: index === 0 ? '0' : '2rem',
                    marginRight: '2rem',
                  }}
                />
              ))}
            </div>

            {/* Steps */}
            <div className="grid grid-cols-5 gap-6">
              {steps.map((step) => {
                const Icon = step.icon;
                return (
                  <div key={step.number} className="relative">
                    <div className="flex flex-col items-center text-center">
                      {/* Icon Circle */}
                      <div className="relative mb-6 group">
                        <div className={`absolute -inset-2 bg-gradient-to-r ${step.color} rounded-full blur-xl opacity-30 group-hover:opacity-50 transition duration-300`} />
                        <div className={`relative w-32 h-32 rounded-2xl bg-gradient-to-br ${step.bgColor} backdrop-blur-sm border border-white/10 flex flex-col items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:border-white/20`}>
                          <Icon className={`w-12 h-12 mb-2 bg-gradient-to-br ${step.color} bg-clip-text text-transparent`} strokeWidth={2.5} />
                          <div className={`text-2xl font-black bg-gradient-to-br ${step.color} bg-clip-text text-transparent`}>
                            {step.number}
                          </div>
                        </div>
                      </div>

                      {/* Content */}
                      <h3 className="text-xl font-bold text-white mb-2">
                        {step.title}
                      </h3>
                      <p className="text-sm text-slate-400 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Mobile & Tablet: Vertical Steps */}
        <div className="lg:hidden space-y-6">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isLast = index === steps.length - 1;

            return (
              <div key={step.number} className="relative">
                {/* Connection Line */}
                {!isLast && (
                  <div className="absolute left-8 top-20 bottom-0 w-0.5 bg-gradient-to-b from-violet-500/30 to-purple-500/30" />
                )}

                <div className="flex gap-4">
                  {/* Icon */}
                  <div className="relative flex-shrink-0 group">
                    <div className={`absolute -inset-1.5 bg-gradient-to-r ${step.color} rounded-xl blur-lg opacity-30 group-hover:opacity-50 transition duration-300`} />
                    <div className={`relative w-16 h-16 rounded-xl bg-gradient-to-br ${step.bgColor} backdrop-blur-sm border border-white/10 flex items-center justify-center`}>
                      <Icon className={`w-7 h-7 bg-gradient-to-br ${step.color} bg-clip-text text-transparent`} strokeWidth={2.5} />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 pb-8">
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`px-3 py-1 rounded-full bg-gradient-to-r ${step.bgColor} border border-white/10`}>
                        <span className={`text-sm font-black bg-gradient-to-r ${step.color} bg-clip-text text-transparent`}>
                          Step {step.number}
                        </span>
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">
                      {step.title}
                    </h3>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 text-center">
          <div className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-500/10 to-purple-500/10 border border-violet-500/20 backdrop-blur-sm">
            <span className="text-slate-300 font-medium">
              Siap untuk mulai?
            </span>
            <a
              href="#paket"
              className="inline-flex items-center gap-1 text-violet-400 font-bold hover:text-violet-300 transition-colors duration-200"
            >
              Pilih Paket Sekarang
              <ChevronRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
