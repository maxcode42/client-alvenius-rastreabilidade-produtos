import { render } from "@testing-library/react";
import { MenuProvider } from "hooks/menu-context";

function customRender(ui, options = {}) {
  return render(ui, {
    ...options,
    wrapper: ({ children }) => <MenuProvider>{children}</MenuProvider>,
  });
}

export * from "@testing-library/react";
export { customRender as render };

// import { render } from "@testing-library/react";

// export function customRender(ui, options) {
//   return render(ui, {
//     ...options,
//     wrapper: ({ children }) => {
//       return children;
//     },
//   });
// }

// export * from "@testing-library/react";
