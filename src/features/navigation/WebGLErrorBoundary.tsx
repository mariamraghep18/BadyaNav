import { Component, type ReactNode } from 'react';
import { StateView } from '@/components/ui';

interface WebGLErrorBoundaryProps {
  fallbackTitle: string;
  fallbackBody: string;
  children: ReactNode;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
}

export class WebGLErrorBoundary extends Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  public override state: WebGLErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true };
  }

  public override componentDidCatch(): void {
    // Graceful fallback to 2D schematic when WebGL context is unavailable
  }

  public override render() {
    if (this.state.hasError) {
      return (
        <StateView
          variant="empty"
          title={this.props.fallbackTitle}
          description={this.props.fallbackBody}
        />
      );
    }
    return this.props.children;
  }
}
