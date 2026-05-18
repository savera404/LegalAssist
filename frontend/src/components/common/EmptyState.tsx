interface EmptyStateProps {
  message: string;
}

export function EmptyState({ message }: EmptyStateProps) {
  return (
    <div className="text-center text-gray-400 mt-20">
      <p className="text-xl">{message}</p>
    </div>
  );
}