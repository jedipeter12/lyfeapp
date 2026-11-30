import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { onlineManager } from "@tanstack/react-query";
import TasksScreen from "../tasks";
import { OfflineWriteError } from "@/lib/supabase/repositories";

afterEach(() => onlineManager.setOnline(true));

const mockCreate = jest.fn();
const mockUpdate = jest.fn();
const mockList = jest.fn();
const mockRules = jest.fn();
const mockCompleteRecurring = jest.fn();
const mockSaveRule = jest.fn();
const mockReminders = jest.fn();
const mockEnableReminder = jest.fn();
const mockDisableReminder = jest.fn();
const mockRequestPermission = jest.fn();
const mockReconcile = jest.fn();
const task = {
  id: "44444444-4444-4444-8444-444444444444",
  user_id: "11111111-1111-4111-8111-111111111111",
  title: "Renew registration",
  description: null,
  status: "pending",
  priority: "medium",
  due_at: null,
  completed_at: null,
  deleted_at: null,
  pet_id: null,
  vehicle_id: null,
  created_at: "2026-11-17T12:00:00+00:00",
  updated_at: "2026-11-17T12:00:00+00:00",
};

jest.mock("@/lib/supabase/AuthProvider", () => ({
  useAuth: () => ({
    session: { user: { id: "11111111-1111-4111-8111-111111111111" } },
  }),
}));
jest.mock("@/services/notifications/localNotifications", () => ({
  requestReminderPermission: () => mockRequestPermission(),
  reconcileLocalReminders: (...args: unknown[]) => mockReconcile(...args),
}));
jest.mock("@/features/attachments/AttachmentSection", () => ({
  AttachmentSection: ({
    target,
    userId,
    entityId,
  }: {
    target: string;
    userId: string;
    entityId: string;
  }) =>
    jest
      .requireActual<typeof import("react")>("react")
      .createElement(
        jest.requireActual<typeof import("react-native")>("react-native").Text,
        null,
        `Attachments ${target} ${userId} ${entityId}`,
      ),
}));
jest.mock("@/lib/query/entities", () => ({
  useTasksByCompletion: (...args: unknown[]) => mockList(...args),
  useEntity: () => ({ data: null }),
  useEntityList: (table: string) => ({
    data:
      table === "vehicles"
        ? [
            {
              id: "55555555-5555-4555-8555-555555555555",
              year: 2020,
              make: "Example",
              model: "Car",
            },
          ]
        : [],
  }),
  useCreateEntity: () => ({ mutateAsync: mockCreate }),
  useUpdateEntity: () => ({ mutateAsync: mockUpdate }),
  useTaskRecurrenceRules: () => mockRules(),
  useTaskReminders: () => mockReminders(),
  useEnableTaskReminder: () => ({ mutateAsync: mockEnableReminder }),
  useDisableTaskReminder: () => ({ mutateAsync: mockDisableReminder }),
  useTaskOccurrenceHistory: () => ({ data: [], isPending: false }),
  useSaveTaskRecurrenceRule: () => ({ mutateAsync: mockSaveRule }),
  useCompleteRecurringTask: () => ({ mutateAsync: mockCompleteRecurring }),
}));

beforeEach(() => {
  mockCreate.mockReset().mockResolvedValue(task);
  mockUpdate.mockReset().mockResolvedValue(task);
  mockList.mockReset().mockReturnValue({ data: [task] });
  mockRules
    .mockReset()
    .mockReturnValue({ data: [], isPending: false, isError: false });
  mockCompleteRecurring.mockReset().mockResolvedValue({});
  mockSaveRule.mockReset().mockResolvedValue({});
  mockReminders.mockReset().mockReturnValue({
    data: [],
    isPending: false,
    isError: false,
    refetch: jest.fn().mockResolvedValue({ data: [] }),
  });
  mockEnableReminder.mockReset().mockResolvedValue({});
  mockDisableReminder.mockReset().mockResolvedValue({});
  mockRequestPermission.mockReset().mockResolvedValue(true);
  mockReconcile.mockReset().mockResolvedValue(undefined);
});

it("asks for notification permission only when enabling a due reminder", async () => {
  mockList.mockReturnValue({
    data: [{ ...task, due_at: "2099-05-01T14:00:00.000Z" }],
  });
  const screen = await render(<TasksScreen />);
  expect(mockRequestPermission).not.toHaveBeenCalled();
  fireEvent.press(screen.getByRole("button", { name: "Remind at due time" }));
  await waitFor(() => expect(mockEnableReminder).toHaveBeenCalledWith(task.id));
  expect(mockRequestPermission).toHaveBeenCalledTimes(1);
  expect(mockReconcile).toHaveBeenCalledWith(task.user_id);
});

it("completes a recurring occurrence through the atomic mutation and shows history", async () => {
  const recurringTask = { ...task, due_at: "2027-05-01T14:00:00.000Z" };
  const rule = {
    id: "66666666-6666-4666-8666-666666666666",
    user_id: task.user_id,
    task_id: task.id,
    frequency: "monthly",
    interval: 1,
    weekdays: null,
    timezone: "America/Chicago",
    end_at: null,
    anchor_local_date: "2027-05-01",
    anchor_local_time: "09:00",
  };
  mockList.mockReturnValue({ data: [recurringTask] });
  mockRules.mockReturnValue({ data: [rule], isPending: false, isError: false });
  const screen = await render(<TasksScreen />);
  await fireEvent.press(
    screen.getByRole("button", { name: "Complete occurrence" }),
  );
  await waitFor(() =>
    expect(mockCompleteRecurring).toHaveBeenCalledWith({
      task: recurringTask,
      rule,
    }),
  );
  expect(mockUpdate).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole("button", { name: "History" }));
  expect(screen.getByText("No completed occurrences")).toBeTruthy();
});

it("creates a linked task and submits completion through the task mutation", async () => {
  const screen = await render(<TasksScreen />);
  await fireEvent.press(screen.getByRole("button", { name: "New task" }));
  await fireEvent.changeText(screen.getByLabelText("Title"), "  Wash car  ");
  await fireEvent.press(
    screen.getByRole("button", { name: "Vehicle: 2020 Example Car" }),
  );
  await fireEvent.press(screen.getByRole("button", { name: "Save task" }));
  await waitFor(() =>
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Wash car",
        status: "pending",
        vehicle_id: "55555555-5555-4555-8555-555555555555",
        pet_id: null,
      }),
    ),
  );
  await fireEvent.press(screen.getByRole("button", { name: "Complete" }));
  await waitFor(() =>
    expect(mockUpdate).toHaveBeenCalledWith({
      id: task.id,
      changes: { status: "completed", completed_at: expect.any(String) },
    }),
  );
  await fireEvent.press(screen.getByRole("button", { name: "completed" }));
  expect(mockList).toHaveBeenLastCalledWith(task.user_id, "completed", 0);
});

it("opens the selected task's owner-scoped attachment view", async () => {
  const screen = await render(<TasksScreen />);
  await fireEvent.press(
    screen.getByRole("button", { name: `Attachments for ${task.title}` }),
  );
  expect(
    screen.getByText(`Attachments tasks ${task.user_id} ${task.id}`),
  ).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Back to tasks" }));
  expect(
    screen.getByRole("button", { name: `Attachments for ${task.title}` }),
  ).toBeTruthy();
});

it("retains cached tasks and offers retry after a failed refresh", async () => {
  const retry = jest.fn();
  mockList.mockReturnValue({ data: [task], isError: true, refetch: retry });
  const screen = await render(<TasksScreen />);
  expect(screen.getByText("Could not refresh tasks")).toBeTruthy();
  expect(screen.getByText(task.title)).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Try again" }));
  expect(retry).toHaveBeenCalled();
});

it("keeps an unsaved task draft when a disconnected write is rejected", async () => {
  onlineManager.setOnline(false);
  mockCreate.mockRejectedValueOnce(new OfflineWriteError());
  const screen = await render(<TasksScreen />);
  await fireEvent.press(screen.getByRole("button", { name: "New task" }));
  await fireEvent.changeText(screen.getByLabelText("Title"), "Pay bill");
  await fireEvent.press(screen.getByRole("button", { name: "Save task" }));
  await waitFor(() =>
    expect(
      screen.getByText("Connect to the internet before saving changes."),
    ).toBeTruthy(),
  );
  expect(screen.getByLabelText("Title").props.value).toBe("Pay bill");
  expect(screen.queryByText("Task saved.")).toBeNull();
  onlineManager.setOnline(true);
  await waitFor(() =>
    expect(
      screen.queryByText("Connect to the internet before saving changes."),
    ).toBeNull(),
  );
  expect(screen.getByLabelText("Title").props.value).toBe("Pay bill");
});
