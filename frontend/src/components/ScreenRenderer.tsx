import type { Screen } from '../types/app'
import type { ToastType } from '../types/toast'
import { HomeScreen } from '../screens/HomeScreen'
import TaskFormScreen     from '../screens/TaskFormScreen'
import CalendarScreen     from '../screens/CalendarScreen'
import AchievementsScreen from '../screens/AchievementsScreen'
import TeamScreen         from '../screens/TeamScreen'

type Props = {
    activeScreen:   Screen
    onShowToast:    (msg: string, type?: ToastType) => void
    onChangeScreen: (screen: Screen) => void
}

export default function ScreenRenderer({ activeScreen, onShowToast, onChangeScreen }: Props) {
    switch (activeScreen) {
        case 'home':
            return <HomeScreen />
        case 'add':
            return (
                <TaskFormScreen
                    onSuccess={() => {
                        onShowToast('Tâche créée !', 'success')
                        onChangeScreen('home')
                    }}
                    onCancel={() => onChangeScreen('home')}
                />
            )
        case 'calendar':
            return (
                <CalendarScreen
                    onCreateTask={() => onChangeScreen('add')}
                    onGoHome={() => onChangeScreen('home')}
                />
            )
        case 'achievements':
            return <AchievementsScreen onGoHome={() => onChangeScreen('home')} />
        case 'team':
            return <TeamScreen />
        default:
            return null
    }
}