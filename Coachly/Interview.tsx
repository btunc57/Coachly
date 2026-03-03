import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { sendMessage, generateReport, getInterview } from '../lib/api';
import { Send, ArrowLeft, Loader2, TrendingUp, CheckCircle, AlertCircle, Award } from 'lucide-react';
import CoachlyLogo from '../components/CoachlyLogo';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface Report {
  overall_score: number;
  communication_score: number;
  technical_score: number;
  confidence_score: number;
  strengths: string[];
  improvements: string[];
  detailed_feedback: string;
  recommendation: string;
}

export default function Interview() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [report, setReport] = useState<Report | null>(null);
  const [generatingReport, setGeneratingReport] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!id) return;
    getInterview(id).then((data) => {
      if (data.messages) setMessages(data.messages);
      if (data.report) setReport(data.report);
      if (data.status === 'completed') setIsFinished(true);
    });
  }, [id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading || !id) return;
    const userMsg = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const data = await sendMessage(id, userMsg);
      setMessages((prev) => [...prev, { role: 'assistant', content: data.message }]);
      if (data.isFinished) {
        setIsFinished(true);
        setGeneratingReport(true);
        const rpt = await generateReport(id);
        setReport(rpt);
        setGeneratingReport(false);
      }
    } catch (e) {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Bağlantı hatası oluştu.' }]);
    } finally {
      setLoading(false);
    }
  };

  const getRecommendationColor = (rec: string) => {
    if (rec === 'hire') return 'text-emerald-400';
    if (rec === 'maybe') return 'text-amber-400';
    return 'text-red-400';
  };

  const getRecommendationText = (rec: string) => {
    if (rec === 'hire') return '✓ İşe Alınabilir';
    if (rec === 'maybe') return '~ Değerlendirilebilir';
    return '✗ Uygun Değil';
  };

  const ScoreBar = ({ label, score }: { label: string; score: number }) => (
    <div className="mb-3">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-400">{label}</span>
        <span className="font-bold text-white">{score}/100</span>
      </div>
      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full transition-all duration-1000"
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white font-['Syne',sans-serif] flex flex-col">
      {/* Header */}
      <div className="border-b border-white/8 px-6 py-4 flex items-center gap-4">
        <button onClick={() => navigate('/')} className="text-gray-500 hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </button>
        <CoachlyLogo size={28} />
        <span className="font-black text-sm tracking-tight">Coachly</span>
        <div className="flex items-center gap-2 ml-2">
          <div className={`w-2 h-2 rounded-full ${isFinished ? 'bg-gray-500' : 'bg-emerald-400 animate-pulse'}`} />
          <span className="text-sm text-gray-400">
            {isFinished ? 'Mülakat tamamlandı' : 'Mülakat devam ediyor'}
          </span>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Chat Area */}
        <div className={`flex flex-col ${report ? 'w-1/2' : 'w-full'} border-r border-white/8`}>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-xs font-bold text-blue-400 mr-3 flex-shrink-0 mt-1">
                    İK
                  </div>
                )}
                <div
                  className={`max-w-lg px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-blue-600/30 border border-blue-500/30 text-white'
                      : 'bg-white/5 border border-white/8 text-gray-200'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-xs font-bold text-blue-400 mr-3 flex-shrink-0">
                  İK
                </div>
                <div className="bg-white/5 border border-white/8 rounded-2xl px-4 py-3">
                  <Loader2 size={16} className="animate-spin text-blue-400" />
                </div>
              </div>
            )}
            {generatingReport && (
              <div className="text-center text-sm text-gray-500 py-4">
                <Loader2 size={16} className="animate-spin inline mr-2" />
                Performans raporu oluşturuluyor...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          {!isFinished && (
            <div className="p-4 border-t border-white/8">
              <div className="flex gap-3">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                  placeholder="Yanıtınızı yazın..."
                  disabled={loading}
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50 disabled:opacity-50 transition-colors"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || loading}
                  className="w-11 h-11 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 rounded-xl flex items-center justify-center transition-colors"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Report Panel */}
        {report && (
          <div className="w-1/2 overflow-y-auto p-6">
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-1">
                <Award size={18} className="text-blue-400" />
                <h2 className="font-black text-lg">Performans Raporu</h2>
              </div>
              <div className={`text-sm font-semibold ${getRecommendationColor(report.recommendation)}`}>
                {getRecommendationText(report.recommendation)}
              </div>
            </div>

            {/* Overall Score */}
            <div className="bg-white/3 border border-white/8 rounded-2xl p-6 mb-4 text-center">
              <div className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400 mb-1">
                {report.overall_score}
              </div>
              <div className="text-gray-500 text-sm">Genel Puan</div>
            </div>

            {/* Score Bars */}
            <div className="bg-white/3 border border-white/8 rounded-2xl p-5 mb-4">
              <h3 className="text-xs uppercase tracking-wider text-gray-500 mb-4 flex items-center gap-2">
                <TrendingUp size={12} /> Kategori Puanları
              </h3>
              <ScoreBar label="İletişim" score={report.communication_score} />
              <ScoreBar label="Teknik Bilgi" score={report.technical_score} />
              <ScoreBar label="Özgüven" score={report.confidence_score} />
            </div>

            {/* Strengths */}
            <div className="bg-emerald-500/5 border border-emerald-500/15 rounded-2xl p-5 mb-4">
              <h3 className="text-xs uppercase tracking-wider text-emerald-400 mb-3 flex items-center gap-2">
                <CheckCircle size={12} /> Güçlü Yönler
              </h3>
              {report.strengths.map((s, i) => (
                <div key={i} className="text-sm text-gray-300 mb-2 flex items-start gap-2">
                  <span className="text-emerald-400 mt-0.5">+</span>
                  {s}
                </div>
              ))}
            </div>

            {/* Improvements */}
            <div className="bg-amber-500/5 border border-amber-500/15 rounded-2xl p-5 mb-4">
              <h3 className="text-xs uppercase tracking-wider text-amber-400 mb-3 flex items-center gap-2">
                <AlertCircle size={12} /> Gelişim Alanları
              </h3>
              {report.improvements.map((s, i) => (
                <div key={i} className="text-sm text-gray-300 mb-2 flex items-start gap-2">
                  <span className="text-amber-400 mt-0.5">→</span>
                  {s}
                </div>
              ))}
            </div>

            {/* Detailed Feedback */}
            <div className="bg-white/3 border border-white/8 rounded-2xl p-5">
              <h3 className="text-xs uppercase tracking-wider text-gray-500 mb-3">Detaylı Değerlendirme</h3>
              <p className="text-sm text-gray-300 leading-relaxed">{report.detailed_feedback}</p>
            </div>

            <button
              onClick={() => navigate('/')}
              className="w-full mt-4 py-3 bg-blue-600/20 border border-blue-500/30 hover:bg-blue-600/30 rounded-xl text-sm font-semibold text-blue-400 transition-colors"
            >
              Yeni Mülakat Başlat
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
