'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { getLocalProjects, getLocalTasks, clearLocalData, insertProject, insertTask } from '@/lib/storage';
import { Project, Task } from '@/types';

interface ImportLocalDataProps {
  onImported: (projects: Project[], tasks: Task[]) => void;
}

export default function ImportLocalData({ onImported }: ImportLocalDataProps) {
  const [localProjects, setLocalProjects] = useState<Project[]>([]);
  const [localTasks, setLocalTasks] = useState<Task[]>([]);
  const [importing, setImporting] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    setLocalProjects(getLocalProjects());
    setLocalTasks(getLocalTasks());
  }, []);

  if (dismissed || localProjects.length === 0) return null;

  const handleImport = async () => {
    setImporting(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');
      for (const project of localProjects) {
        await insertProject(supabase, project, user.id);
      }
      for (const task of localTasks) {
        await insertTask(supabase, task, user.id);
      }
      onImported(localProjects, localTasks);
      clearLocalData();
      setDismissed(true);
    } catch (err) {
      console.error('Failed to import local data:', err);
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="mb-4 p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-white/80">
            Найдено <span className="font-semibold text-indigo-400">{localProjects.length}</span> проектов в этом браузере.
            Импортировать в облако?
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => { setDismissed(true); clearLocalData(); }}
            className="px-3 py-1.5 rounded-lg text-xs text-white/40 hover:text-white/60 hover:bg-white/5 transition-colors"
          >
            Пропустить
          </button>
          <button
            onClick={handleImport}
            disabled={importing}
            className="px-4 py-1.5 rounded-lg text-xs font-medium bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 transition-colors disabled:opacity-50"
          >
            {importing ? 'Импорт...' : 'Импортировать'}
          </button>
        </div>
      </div>
    </div>
  );
}
