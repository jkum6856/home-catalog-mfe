import React from "react";
import ReactDOM from "react-dom/client";
import singleSpaReact from "single-spa-react";
import Root from "./root.component";

// Bootstrap the store and other dependencies
import './store/store';
import './services/api';

const lifecycles = singleSpaReact({
  React,
  ReactDOMClient: ReactDOM,
  rootComponent: Root,
  errorBoundary(err, info, props) {
    console.error(err);
    return (
      <div className="error-boundary">
        <h2>Something went wrong</h2>
        <details style={{ whiteSpace: "pre-wrap" }}>
          {err?.toString()}
          <br />
          {info?.componentStack}
        </details>
      </div>
    );
  },
});

export const { bootstrap, mount, unmount } = lifecycles;
