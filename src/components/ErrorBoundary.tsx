import {Component, type ReactNode} from 'react';
import {ServerErrorPage} from '../pages/ServerErrorPage';

type State = {failed: boolean};

/**
 * Shows the 500 page when rendering throws; without it React removes the whole UI. A class,
 * since React has no hook for this.
 */
export class ErrorBoundary extends Component<{children: ReactNode}, State> {
  state: State = {failed: false};

  static getDerivedStateFromError(): State {
    return {failed: true};
  }

  render() {
    if (this.state.failed) return <ServerErrorPage />;

    return this.props.children;
  }
}
