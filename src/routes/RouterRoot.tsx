import React from "react";

interface RouterRootProps {
  layout: React.ComponentType<{ children: React.ReactNode }>;
  element: React.ComponentType;
}

const RouterRoot: React.FC<RouterRootProps> = ({ layout: Layout, element: Element }) => {
  return (
    <Layout>
      <Element />
    </Layout>
  );
};

export default RouterRoot;
