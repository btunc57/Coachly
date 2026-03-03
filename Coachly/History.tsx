import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getHistory } from '../lib/api';
import { ArrowLeft, Calendar, Building2 } from 'lucide-react';
import CoachlyLogo from '../components/CoachlyLogo';

interface HistoryItem {
  id: string;
  job_title: string;
  company_name: string;
  status: string;
  created_at: string;
  overall_score: number | null;
  recommendation: string | null;
}

export default function History() {
  const navigate = useNavigate();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getHistory().then((data) => {
      setHistory(data);
      setLoading(false);
    });
  }, []);

  const getRecColor = (rec: string | null) => {
    if (rec === 'hire') return 'text-emerald-400';
    if (rec === 'maybe') return 'text-amber-400';
    if (rec === 'no_hire') return 'text-red-400';
    return 'text-gray-500';
  };

  const getRecText = (rec: string | null) => {
    if (rec === 'hire') return 'İşe Alınabilir';
    if (rec === 'maybe') return 'Değerlendirilebilir';
    if (rec === 'no_hire') return 'Uygun Değil';
    return 'Devam Ediyor';
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white font-['Syne',sans-serif]">
      <div className="max-w-3xl mx-auto px-6 py-12">
        <div className="flex items-center gap-4 mb-10">
          <button onClick={() => navigate('/')} className="text-gray-500 hover:text-white transition-colors">
            <ArrowLeft size={20} />
          </button>
          <CoachlyLogo size={28} />
          <h1 className="text-2xl font-black">Mülakat Geçmişi</h1>
        </div>

        {loading ? (
          <div className="text-center text-gray-500 py-20">Yükleniyor...</div>
        ) : history.length === 0 ? (
          <div className="text-center text-gray-500 py-20">
            <p className="mb-4">Henüz mülakat yapılmamış.</p>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-2 bg-blue-600/20 border border-blue-500/30 rounded-xl text-blue-400 text-sm hover:bg-blue-600/30 transition-colors"
            >
              İlk mülakatını başlat
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((item) => (
              <div
                key={item.id}
                onClick={() => navigate(`/interview/${item.id}`)}
                className="bg-white/3 border border-white/8 hover:border-white/15 rounded-2xl p-5 cursor-pointer transition-all hover:bg-white/5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-semibold text-sm mb-1">
                      {item.job_title || 'İsimsiz Pozisyon'}
                    </div>
                    {item.company_name && (
                      <div className="flex items-center gap-1 text-xs text-gray-500 mb-2">
                        <Building2 size={11} />
                        {item.company_name}
                      </div>
                    )}
                    <div className="flex items-center gap-1 text-xs text-gray-600">
                      <Calendar size={11} />
                      {new Date(item.created_at).toLocaleDateString('tr-TR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </div>
                  </div>
                  <div className="text-right">
                    {item.overall_score !== null && (
                      <div className="text-2xl font-black text-white mb-1">{item.overall_score}</div>
                    )}
                    <div className={`text-xs font-semibold ${getRecColor(item.recommendation)}`}>
                      {getRecText(item.recommendation)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
