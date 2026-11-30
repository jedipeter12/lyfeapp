import { act, render } from "@testing-library/react-native";
import { onlineManager } from "@tanstack/react-query";
import { Text } from "react-native";
import { AppScreen } from "../AppScreen";
import { FeedbackState } from "../FeedbackState";

afterEach(() => onlineManager.setOnline(true));

it("marks displayed information as potentially stale and waits for connectivity", async () => {
  const screen = await render(
    <AppScreen scroll>
      <Text>Previously loaded task</Text>
      <FeedbackState kind="loading" title="Loading tasks…" />
      <FeedbackState
        kind="loading"
        title="Loading account…"
        networkDependent={false}
      />
    </AppScreen>,
  );
  await act(() => onlineManager.setOnline(false));
  expect(screen.getByText("Previously loaded task")).toBeTruthy();
  expect(screen.getByText(/Displayed data may be out of date/)).toBeTruthy();
  expect(screen.getByText("Waiting for connection")).toBeTruthy();
  expect(screen.queryByText("Loading tasks…")).toBeNull();
  expect(screen.getByText("Loading account…")).toBeTruthy();

  await act(() => onlineManager.setOnline(true));
  expect(screen.queryByText(/Displayed data may be out of date/)).toBeNull();
  expect(screen.getByText("Loading tasks…")).toBeTruthy();
});
