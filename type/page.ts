export interface ErrorPageProps {
  reset: () => void;
  error: Error & {
    digest?: string;
  };
}
