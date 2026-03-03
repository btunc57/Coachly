import { Router } from 'express';
import * as db from '../services/dbService';
import * as claude from '../services/claudeService';

export const interviewRouter = Router();

// Yeni mülakat başlat
interviewRouter.post('/start', async (req, res) => {
  try {
    const { jobDescription, jobTitle, companyName } = req.body;
    if (!jobDescription) return res.status(400).json({ error: 'jobDescription gerekli' });

    const interview = await db.createInterview(jobDescription, jobTitle || '', companyName || '');

    // AI'nin açılış mesajını al
    const aiMessage = await claude.chat(jobDescription, []);
    await db.saveMessage(interview.id, 'assistant', aiMessage);

    res.json({ interviewId: interview.id, message: aiMessage });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
});

// Mesaj gönder
interviewRouter.post('/:id/message', async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    if (!content) return res.status(400).json({ error: 'content gerekli' });

    // Kullanıcı mesajını kaydet
    await db.saveMessage(id, 'user', content);

    // Tüm mesajları al
    const allMessages = await db.getMessages(id);
    const interview = await db.getInterviewById(id);

    // AI yanıtı al
    const aiResponse = await claude.chat(
      interview.job_description,
      allMessages.map((m) => ({ role: m.role, content: m.content }))
    );

    await db.saveMessage(id, 'assistant', aiResponse);

    const isFinished = aiResponse.includes('[MÜLAKAT_BİTTİ]');
    const cleanResponse = aiResponse.replace('[MÜLAKAT_BİTTİ]', '').trim();

    res.json({ message: cleanResponse, isFinished });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
});

// Rapor oluştur
interviewRouter.post('/:id/report', async (req, res) => {
  try {
    const { id } = req.params;
    const interview = await db.getInterviewById(id);
    const messages = await db.getMessages(id);

    const report = await claude.generateReport(
      interview.job_description,
      messages.map((m) => ({ role: m.role, content: m.content }))
    );

    const saved = await db.saveReport(id, report);
    res.json(saved);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Rapor oluşturulamadı' });
  }
});

// Mülakat detayı
interviewRouter.get('/:id', async (req, res) => {
  try {
    const interview = await db.getInterviewById(req.params.id);
    res.json(interview);
  } catch (err) {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
});
