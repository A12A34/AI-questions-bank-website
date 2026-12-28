-- Apply after 001_platform.sql.
create table public.study_lessons (
  id text primary key,
  semester_id text not null references public.semesters(id),
  subject text not null,
  title text not null,
  summary text not null default '',
  markdown text not null default '',
  position integer not null default 0,
  status text not null default 'draft' check (status in ('draft','published')),
  updated_at timestamptz not null default now()
);
create table public.study_progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id text not null references public.study_lessons(id) on delete cascade,
  completed boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
alter table public.study_lessons enable row level security;
alter table public.study_progress enable row level security;
revoke all on public.study_lessons, public.study_progress from anon, authenticated;
grant all on public.study_lessons, public.study_progress to service_role;
insert into public.study_lessons(id,semester_id,subject,title,summary,markdown,status)
values ('dl-neural-networks','s1','Deep Learning','Introduction to Neural Networks',
 'Learn how inputs, weights, biases and activations work together.',
 $lesson$# What is a neural network?

An artificial neural network is a model inspired by networks of biological neurons. It transforms input features into predictions through layers of connected neurons.

# Weights and bias

A neuron first calculates a weighted sum. Each weight controls the contribution of an input. The bias shifts the result.

$$
z = w_1 x_1 + w_2 x_2 + b
$$

# Worked example

Suppose the inputs are 2 and 3, the weights are 2 and 1, and the bias is 1.

$$
z = 2(2) + 1(3) + 1 = 8
$$

# Activation

An activation function transforms the weighted sum. ReLU returns zero for negative inputs and the input itself for positive inputs.

$$
\operatorname{ReLU}(z) = \max(0,z)
$$

# Summary

A neuron combines inputs using weights and a bias, then applies an activation function. Training adjusts weights and biases to reduce prediction error.$lesson$,
 'published')
on conflict (id) do nothing;
