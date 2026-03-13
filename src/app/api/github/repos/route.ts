import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { fetchUserRepos } from '@/lib/github';

export async function GET() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const githubToken = user.user_metadata?.github_token;
  if (!githubToken) {
    return NextResponse.json(
      { error: 'GitHub token not found. Please re-login.' },
      { status: 400 }
    );
  }

  try {
    const repos = await fetchUserRepos(githubToken);
    return NextResponse.json(repos);
  } catch (err) {
    console.error('Failed to fetch GitHub repos:', err);
    return NextResponse.json(
      { error: 'Failed to fetch repositories' },
      { status: 500 }
    );
  }
}
