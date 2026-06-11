import { Request, Response } from 'express';
import * as jobService from '../services/jobService';
import * as importService from '../services/importService';
import { JobStatus, CreateJobRequest, UpdateJobRequest } from '../types/job';

export async function listJobs(req: Request, res: Response) {
  try {
    const userId = req.userId!;
    const status = req.query.status as JobStatus | undefined;
    if (status && !['applied', 'interview', 'offer', 'rejected'].includes(status)) {
      res.status(400).json({ error: 'Invalid status filter' });
      return;
    }
    const jobs = await jobService.getAllJobs(userId, status);
    res.json(jobs);
  } catch (err) {
    console.error('Error listing jobs:', err);
    res.status(500).json({ error: 'Failed to fetch jobs' });
  }
}

export async function getJob(req: Request, res: Response) {
  try {
    const userId = req.userId!;
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid job ID' });
      return;
    }
    const job = await jobService.getJobById(userId, id);
    if (!job) {
      res.status(404).json({ error: 'Job not found' });
      return;
    }
    res.json(job);
  } catch (err) {
    console.error('Error getting job:', err);
    res.status(500).json({ error: 'Failed to fetch job' });
  }
}

export async function addJob(req: Request, res: Response) {
  try {
    const userId = req.userId!;
    const { title, company, position, location, status, url } = req.body as CreateJobRequest;
    if (!title || !company) {
      res.status(400).json({ error: 'Title and company are required' });
      return;
    }
    const job = await jobService.createJob(userId, { title, company, position, location, status, url });
    res.status(201).json(job);
  } catch (err) {
    console.error('Error creating job:', err);
    res.status(500).json({ error: 'Failed to create job' });
  }
}

export async function editJob(req: Request, res: Response) {
  try {
    const userId = req.userId!;
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid job ID' });
      return;
    }
    const data = req.body as UpdateJobRequest;
    const job = await jobService.updateJob(userId, id, data);
    if (!job) {
      res.status(404).json({ error: 'Job not found' });
      return;
    }
    res.json(job);
  } catch (err) {
    console.error('Error updating job:', err);
    res.status(500).json({ error: 'Failed to update job' });
  }
}

export async function removeJob(req: Request, res: Response) {
  try {
    const userId = req.userId!;
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid job ID' });
      return;
    }
    const deleted = await jobService.deleteJob(userId, id);
    if (!deleted) {
      res.status(404).json({ error: 'Job not found' });
      return;
    }
    res.status(204).send();
  } catch (err) {
    console.error('Error deleting job:', err);
    res.status(500).json({ error: 'Failed to delete job' });
  }
}

export async function importJob(req: Request, res: Response) {
  try {
    const { url } = req.body as { url?: string };
    if (!url) {
      res.status(400).json({ error: 'URL is required' });
      return;
    }
    try {
      new URL(url);
    } catch {
      res.status(400).json({ error: 'Invalid URL format' });
      return;
    }
    const jobData = await importService.importFromUrl(url);
    res.json(jobData);
  } catch (err) {
    console.error('Error importing job:', err);
    res.status(500).json({ error: 'Failed to import job from URL' });
  }
}

export async function getDashboard(req: Request, res: Response) {
  try {
    const userId = req.userId!;
    const summary = await jobService.getDashboardSummary(userId);
    res.json(summary);
  } catch (err) {
    console.error('Error fetching dashboard:', err);
    res.status(500).json({ error: 'Failed to fetch dashboard' });
  }
}
