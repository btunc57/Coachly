import { Pool } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function createInterview(jobDescription: string, jobTitle: string, companyName: string) {
  const result = await pool.query(
    `INSERT INTO interviews (job_description, job_title, company_name) 
     VALUES ($1, $2, $3) RETURNING *`,
    [jobDescription, jobTitle, companyName]
  );
  return result.rows[0];
}

export async function saveMessage(interviewId: string, role: 'user' | 'assistant', content: string) {
  const result = await pool.query(
    `INSERT INTO messages (interview_id, role, content) VALUES ($1, $2, $3) RETURNING *`,
    [interviewId, role, content]
  );
  return result.rows[0];
}

export async function getMessages(interviewId: string) {
  const result = await pool.query(
    `SELECT * FROM messages WHERE interview_id = $1 ORDER BY created_at ASC`,
    [interviewId]
  );
  return result.rows;
}

export async function saveReport(interviewId: string, report: {
  overall_score: number;
  communication_score: number;
  technical_score: number;
  confidence_score: number;
  strengths: string[];
  improvements: string[];
  detailed_feedback: string;
  recommendation: string;
}) {
  const result = await pool.query(
    `INSERT INTO performance_reports 
     (interview_id, overall_score, communication_score, technical_score, confidence_score, 
      strengths, improvements, detailed_feedback, recommendation)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
    [
      interviewId,
      report.overall_score,
      report.communication_score,
      report.technical_score,
      report.confidence_score,
      report.strengths,
      report.improvements,
      report.detailed_feedback,
      report.recommendation,
    ]
  );

  await pool.query(
    `UPDATE interviews SET status = 'completed', completed_at = NOW() WHERE id = $1`,
    [interviewId]
  );

  return result.rows[0];
}

export async function getInterviewHistory(limit = 20) {
  const result = await pool.query(
    `SELECT i.*, pr.overall_score, pr.recommendation
     FROM interviews i
     LEFT JOIN performance_reports pr ON pr.interview_id = i.id
     ORDER BY i.created_at DESC
     LIMIT $1`,
    [limit]
  );
  return result.rows;
}

export async function getInterviewById(id: string) {
  const interview = await pool.query(`SELECT * FROM interviews WHERE id = $1`, [id]);
  const messages = await getMessages(id);
  const report = await pool.query(
    `SELECT * FROM performance_reports WHERE interview_id = $1`,
    [id]
  );
  return {
    ...interview.rows[0],
    messages,
    report: report.rows[0] || null,
  };
}
