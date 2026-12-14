import {Component, type ReactNode} from 'react';
import {ServerErrorPage} from '../pages/ServerErrorPage';

type State = {failed: boolean};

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
