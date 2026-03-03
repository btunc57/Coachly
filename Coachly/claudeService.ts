import OpenAI from 'openai';

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

function buildSystemPrompt(jobDescription: string): string {
  return `Sen deneyimli bir İK (İnsan Kaynakları) uzmanısın. Coachly platformu üzerinden aşağıdaki iş ilanı için aday mülakat yapıyorsun.

İŞ İLANI:
${jobDescription}

ROLÜN:
- Profesyonel ama samimi bir İK uzmanı olarak davran
- Gerçekçi mülakat soruları sor (davranışsal, teknik, durum bazlı)
- Her yanıtı dikkatle değerlendir, gerektiğinde derinleştirici sorular sor
- Mülakatı doğal bir konuşma akışında yönet
- 8-12 soru sor, ardından mülakatı nazikçe sonlandır

MÜLAKAT YAPISI:
1. Kendinle tanış ve mülakatı başlat
2. Adayın genel deneyimini öğren
3. Pozisyona özgü teknik/beceri soruları
4. Davranışsal sorular (STAR yöntemi)
5. Motivasyon ve kariyer hedefleri
6. Adayın soruları için alan bırak
7. Mülakatı kapat

Türkçe konuş. Her yanıtın sonunda bir sonraki soruyu sor. Mülakatı bitirmek istediğinde mesajının sonuna tam olarak "[MÜLAKAT_BİTTİ]" yaz.`;
}

export async function chat(
  jobDescription: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<string> {
  const response = await client.chat.completions.create({
    model: 'gpt-4o',
    max_tokens: 1024,
    messages: [
      { role: 'system', content: buildSystemPrompt(jobDescription) },
      ...messages.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
    ],
  });

  return response.choices[0]?.message?.content ?? '';
}

export async function generateReport(
  jobDescription: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<{
  overall_score: number;
  communication_score: number;
  technical_score: number;
  confidence_score: number;
  strengths: string[];
  improvements: string[];
  detailed_feedback: string;
  recommendation: string;
}> {
  const transcript = messages
    .map((m) => `${m.role === 'user' ? 'ADAY' : 'İK UZMANI'}: ${m.content}`)
    .join('\n\n');

  const response = await client.chat.completions.create({
    model: 'gpt-4o',
    max_tokens: 2048,
    messages: [
      {
        role: 'system',
        content: 'Sen bir İK analiz uzmanısın. Mülakat transkriptlerini değerlendirip JSON formatında rapor üretiyorsun. Sadece geçerli JSON döndür, başka hiçbir şey yazma.',
      },
      {
        role: 'user',
        content: `Aşağıdaki mülakat transkriptini analiz et ve JSON formatında performans raporu oluştur.

İŞ İLANI:
${jobDescription}

MÜLAKAT TRANSKRİPTİ:
${transcript}

Aşağıdaki JSON formatında yanıt ver:
{
  "overall_score": 0-100 arası puan,
  "communication_score": 0-100 arası iletişim puanı,
  "technical_score": 0-100 arası teknik bilgi puanı,
  "confidence_score": 0-100 arası özgüven puanı,
  "strengths": ["güçlü yön 1", "güçlü yön 2", "güçlü yön 3"],
  "improvements": ["gelişim alanı 1", "gelişim alanı 2", "gelişim alanı 3"],
  "detailed_feedback": "Detaylı değerlendirme metni (200-300 kelime)",
  "recommendation": "hire" veya "maybe" veya "no_hire"
}`,
      },
    ],
  });

  const text = response.choices[0]?.message?.content ?? '{}';
  const clean = text.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}
