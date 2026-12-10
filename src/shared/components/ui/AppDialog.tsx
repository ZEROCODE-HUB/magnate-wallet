import { CircleAlert, Info, Trash2 } from 'lucide-react-native';
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMagnateTheme } from '../../theme';
import { Text } from './Text';

type DialogAction = {
  text: string;
  style?: 'cancel' | 'destructive';
  onPress?: () => void;
};

type Dialog = {
  title: string;
  message?: string;
  actions: readonly DialogAction[];
  icon?: 'trash';
};

type ShowDialog = (
  title: string,
  message?: string,
  actions?: readonly DialogAction[],
  icon?: Dialog['icon'],
) => void;

const DialogContext = createContext<ShowDialog | null>(null);

export function useAppDialog() {
  const showDialog = useContext(DialogContext);
  if (!showDialog) throw new Error('useAppDialog requiere AppDialogProvider');
  return showDialog;
}

export function AppDialogProvider({ children }: { children: ReactNode }) {
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const active = useRef<Dialog | null>(null);
  const { mode, colors } = useMagnateTheme();
  const { width, fontScale } = useWindowDimensions();

  const showDialog = useCallback<ShowDialog>(
    (title, message, actions = [{ text: 'Aceptar' }], icon) => {
      const next = { title, message, actions, icon };
      active.current = next;
      setDialog(next);
    },
    [],
  );

  function dismiss(action?: DialogAction) {
    if (!dialog || active.current !== dialog) return;
    active.current = null;
    setDialog(null);
    action?.onPress?.();
  }

  const destructive = dialog?.actions.some((action) => action.style === 'destructive');
  const Icon = dialog?.icon === 'trash' ? Trash2 : destructive ? CircleAlert : Info;
  const dialogBorder = mode === 'dark' ? '#344A5B' : colors.border;
  const cancelBorder = mode === 'dark' ? '#4A6278' : colors.border;
  const stacked = width < 360 || fontScale > 1.2;

  return (
    <DialogContext.Provider value={showDialog}>
      {children}
      {dialog ? (
        <Modal
          visible
          transparent
          animationType="fade"
          statusBarTranslucent
          navigationBarTranslucent
          onRequestClose={() => dismiss(dialog.actions.find((action) => action.style === 'cancel'))}
        >
          <SafeAreaView className="flex-1 items-center justify-center bg-black/50 px-7">
            <View
              accessibilityViewIsModal
              className="max-h-full w-full max-w-[420px] rounded-2xl border"
              style={{
                backgroundColor: mode === 'dark' ? '#172632' : colors.card,
                borderColor: dialogBorder,
              }}
            >
              <ScrollView className="grow-0" contentContainerClassName="gap-4 p-4">
                <View className="flex-row items-center gap-3 px-2">
                  <View
                    className="h-10 w-10 items-center justify-center rounded-xl"
                    style={{ backgroundColor: destructive ? colors.dangerSoft : colors.accentSoft }}
                  >
                    <Icon size={23} color={destructive ? colors.danger : colors.primary} />
                  </View>
                  <Text
                    accessibilityRole="header"
                    className="flex-1 text-xl font-bold"
                    style={{ color: colors.foreground }}
                  >
                    {dialog.title}
                  </Text>
                </View>
                {dialog.message ? (
                  <Text
                    className="px-2 text-base leading-6"
                    style={{ color: mode === 'dark' ? '#CBD5E1' : colors.muted }}
                  >
                    {dialog.message}
                  </Text>
                ) : null}
                <View className={stacked ? 'gap-2' : 'flex-row gap-3'}>
                  {dialog.actions.map((action) => {
                    const cancel = action.style === 'cancel';
                    const danger = action.style === 'destructive';
                    return (
                      <Pressable
                        key={action.text}
                        accessibilityRole="button"
                        className={`min-h-12 items-center justify-center rounded-xl border px-2 py-2 active:opacity-75 ${stacked ? '' : 'flex-1'}`}
                        style={{
                          borderColor: cancel ? cancelBorder : 'transparent',
                          backgroundColor: cancel
                            ? 'transparent'
                            : danger
                              ? colors.dangerStrong
                              : colors.primaryFill,
                        }}
                        onPress={() => dismiss(action)}
                      >
                        <Text
                          className="text-center text-base font-semibold"
                          style={{
                            color: cancel
                              ? colors.foreground
                              : danger
                                ? colors.danger
                                : colors.primaryForeground,
                          }}
                        >
                          {action.text}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </ScrollView>
            </View>
          </SafeAreaView>
        </Modal>
      ) : null}
    </DialogContext.Provider>
  );
}
