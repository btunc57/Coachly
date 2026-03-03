import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { startInterview } from '../lib/api';
import { Briefcase, Sparkles, Clock, BarChart3 } from 'lucide-react';
import CoachlyLogo from '../components/CoachlyLogo';

export default function Home() {
  const navigate = useNavigate();
  const [jobDescription, setJobDescription] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleStart = async () => {
    if (!jobDescription.trim()) return;
    setLoading(true);
    try {
      const data = await startInterview(jobDescription, jobTitle, companyName);
      navigate(`/interview/${data.interviewId}`);
    } catch (e) {
      alert('Mülakat başlatılamadı. Backend bağlantısını kontrol et.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white font-['Syne',sans-serif]">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-400/8 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      {/* Top nav with logo */}
      <div className="relative z-10 flex items-center gap-3 px-8 py-6">
        <CoachlyLogo size={36} />
        <span className="text-lg font-black tracking-tight">Coachly</span>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-400 text-sm mb-6">
            <Sparkles size={14} />
            AI Destekli Mülakat Koçu
          </div>
          <h1 className="text-6xl font-black mb-4 tracking-tight">
            Mülakata
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
              {' '}Hazır mısın?
            </span>
          </h1>
          <p className="text-gray-400 text-lg max-w-xl mx-auto leading-relaxed">
            İş ilanını yapıştır, AI İK uzmanıyla gerçek mülakat yap, detaylı performans raporu al.
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-3 gap-4 mb-12">
          {[
            { icon: Briefcase, title: 'İlan Analizi', desc: 'Pozisyona özel sorular' },
            { icon: Clock, title: 'Gerçekçi Mülakat', desc: 'Karşılıklı chat akışı' },
            { icon: BarChart3, title: 'Performans Raporu', desc: 'Detaylı geri bildirim' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-white/3 border border-white/8 rounded-2xl p-5 text-center">
              <div className="w-10 h-10 bg-blue-500/15 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Icon size={18} className="text-blue-400" />
              </div>
              <div className="font-semibold text-sm mb-1">{title}</div>
              <div className="text-gray-500 text-xs">{desc}</div>
            </div>
          ))}
        </div>

        {/* Form */}
        <div className="bg-white/3 border border-white/8 rounded-3xl p-8">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs text-gray-400 mb-2 uppercase tracking-wider">Pozisyon Adı</label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="Senior Frontend Developer"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-2 uppercase tracking-wider">Şirket Adı</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Acme Corp"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50 transition-colors"
              />
            </div>
          </div>
          <div className="mb-6">
            <label className="block text-xs text-gray-400 mb-2 uppercase tracking-wider">
              İş İlanı <span className="text-blue-400">*</span>
            </label>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="İş ilanını buraya yapıştır... Görev tanımı, aranan nitelikler, şirket hakkında bilgi içeren tam ilanı yapıştırman AI'nin sana daha iyi sorular sormasını sağlar."
              className="w-full h-48 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50 transition-colors resize-none leading-relaxed"
            />
          </div>
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/history')}
              className="text-sm text-gray-500 hover:text-gray-300 transition-colors"
            >
              Geçmiş mülakatlar →
            </button>
            <button
              onClick={handleStart}
              disabled={!jobDescription.trim() || loading}
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl font-semibold text-sm transition-all transform hover:scale-105 active:scale-95"
            >
              {loading ? 'Hazırlanıyor...' : 'Mülakata Başla ✦'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
