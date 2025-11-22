import { Tab } from "./NavigationTab"

export const Navigation = (props) => {
    const {activeTab, onTabClick} = props
    return (
        <nav className="main-nav">
            <ul>
              <Tab activeTab={activeTab} onTabClick={onTabClick} tabName="Главная"/>
              <Tab activeTab={activeTab} onTabClick={onTabClick} tabName="Подписки"/>
              <Tab activeTab={activeTab} onTabClick={onTabClick} tabName="Новое"/>
            </ul>
          </nav>
    )
};