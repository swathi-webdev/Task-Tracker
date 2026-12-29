import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import TaskForm from '../components/TaskForm';
import { createTask } from '../services/taskService';

export default function CreateTask() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  const handleSubmit = async (payload) => {
    setIsSubmitting(true);
    setServerError(null);

    try {
      await createTask(payload);
      navigate('/dashboard', {
        replace: true,
        state: { feedbackMessage: 'Task created successfully.' },
      });
    } catch (error) {
      const apiError = error.response?.data;
      setServerError({
        message: apiError?.message || 'Failed to create task.',
        errors: apiError?.errors || [],
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="w-full max-w-2xl mx-auto px-3.5 sm:px-5 py-6 sm:py-8 flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <Link to="/dashboard" className="btn btn-secondary btn-sm">
          ← Back to Dashboard
        </Link>
      </div>

      <TaskForm
        asPage
        onSubmit={handleSubmit}
        onCancel={() => navigate('/dashboard')}
        isSubmitting={isSubmitting}
        serverError={serverError}
      />
    </main>
  );
}
