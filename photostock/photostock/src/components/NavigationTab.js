export const Tab = ({ activeTab, tabName, onTabClick }) => {
       return (
        <li 
                className={activeTab === tabName ? 'active' : ''}
                onClick={() => onTabClick(tabName)} 
              >
               {tabName}
        </li>
       )
};
