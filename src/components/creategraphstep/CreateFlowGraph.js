import '../../css/CreateGraphBox.css';
import { customStyleForSelectPlacement } from '../../utils/Utils';
import ClipLoader from 'react-spinners/ClipLoader';
import SyncLoader from "react-spinners/SyncLoader";
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { format } from 'date-fns'; // Recommended for easy date formatting
import { useState } from 'react';
import Select from 'react-select';
import { createGraph } from '../../api/RequestUtils';
import { useGlobalStateValue } from '../../context/GlobalStateProvider';
import { actionTypes } from '../../context/globalReducer';

export default function CreateFlowGraph({ graphConfiguration, onUpdateGraphConfig, gotoBack }) {

  // Context
  const [{ userJWTCookie }, dispatch] = useGlobalStateValue();

  // Month picker
  const [selectedTimeMonth, setSelectedTimeMonth] = useState(new Date());
  const onTimeMonthChange = (date) => {
    setSelectedTimeMonth(date);
    const monthFormatted = format(date, 'yyyy-MM');
    handleSelectedTimeCustomMonth(monthFormatted);
  }

  // Year picker
  const [selectedTimeYear, setSelectedTimeYear] = useState(new Date());
  const onTimeYearChange = (date) => {
    setSelectedTimeYear(date);
    handleSelectedTimeCustomYear(date.getFullYear());
  }

  const closeCreateGraphBox = () => {
    dispatch({
      type: actionTypes.CLOSE_ACTIVE_BOX
    })
  }

  const createPendingGraphWithConfiguration = (graphConfig) => {
    const updatedConfig = {
      ...graphConfig,
      graphCreationStatus: "PENDING",
      id: crypto.randomUUID(), // Autogenerate a random id just to be able to reorder it while it loads
    };
    return {
      graphConfiguration: updatedConfig,
      graphData: null
    }
  }

  const handleCreateGraph = async () => {
    let pendingGraphConfiguration = null;
    try {
      closeCreateGraphBox();
      pendingGraphConfiguration = createPendingGraphWithConfiguration(graphConfiguration);
      dispatch({
        type: actionTypes.APPEND_GRAPH,
        value: pendingGraphConfiguration
      });
      const apiResponse = await createGraph(userJWTCookie, graphConfiguration);
      // Override pending graph that just got created
      if (apiResponse) {
        dispatch({
          type: actionTypes.UPDATE_GRAPH,
          payload: {
            id: pendingGraphConfiguration.graphConfiguration.id,
            data: apiResponse
          }
        });
      }
    } catch (error) {
      dispatch({
        type: actionTypes.DELETE_GRAPH,
        value: pendingGraphConfiguration.graphConfiguration.id
      });
    } finally { }
  }

  const stopPropagation = (event) => {
    event.stopPropagation();
  };

  const handleSelectedTime = (time) => {
    onUpdateGraphConfig({
      flowGraphSettings: {
        ...graphConfiguration.flowGraphSettings,
        dataSettings: {
          ...graphConfiguration.flowGraphSettings.dataSettings,
          time: time
        }
      }
    });
  }

  const handleSelectedTimeCustomMonth = (customMonth) => {
    onUpdateGraphConfig({
      flowGraphSettings: {
        ...graphConfiguration.flowGraphSettings,
        dataSettings: {
          ...graphConfiguration.flowGraphSettings.dataSettings,
          customMonth: customMonth
        }
      }
    });
  }

  const handleSelectedTimeCustomYear = (customYear) => {
    onUpdateGraphConfig({
      flowGraphSettings: {
        ...graphConfiguration.flowGraphSettings,
        dataSettings: {
          ...graphConfiguration.flowGraphSettings.dataSettings,
          customYear: customYear
        }
      }
    });
  }

  const handleSelectedIncomeGrouping = (incomeGrouping) => {
    const fs = graphConfiguration.flowGraphSettings;
    onUpdateGraphConfig({
      flowGraphSettings: {
        ...fs,
        visualizationSettings: {
          ...(fs.visualizationSettings ?? {}),
          incomeGrouping
        }
      },
    });
  }

  const renderTimeMonthPicker = () => {
    return (
      <div className='customdatepicker'>
        <DatePicker
          selected={selectedTimeMonth}
          onChange={onTimeMonthChange}
          showMonthYearPicker
          dateFormat="MMMM yyyy" // This format looks better for a month picker
          inline
        />
      </div>
    );
  }

  const renderTimeYearPicker = () => {
    return (
      <div className='customdatepicker'>
        <DatePicker
          selected={selectedTimeYear}
          onChange={onTimeYearChange}
          showYearPicker
          dateFormat="yyyy"
          inline
        />
      </div>
    );
  }

  const renderIncomeGroupingButtons = () => {
    return (
      <div className='creategraphbox__step__bigbuttons'>
        <button
          className={`${graphConfiguration.flowGraphSettings.visualizationSettings.incomeGrouping === 'INCOME_SOURCE' ? 'selected' : 'not_selected'} small`}
          onClick={() => handleSelectedIncomeGrouping('INCOME_SOURCE')}
        >
          <p>Group by income source</p>
        </button>
        <button
          className={`${graphConfiguration.flowGraphSettings.visualizationSettings.incomeGrouping === 'BANK_ACCOUNT' ? 'selected' : 'not_selected'} small`}
          onClick={() => handleSelectedIncomeGrouping('BANK_ACCOUNT')}
        >
          <p>Group by bank account</p>
        </button>
      </div>
    );
  }

  const renderTimeButtons = () => {
    if (graphConfiguration.burndownSettings.type === 'YEARLY') {
      return (
        <div className='creategraphbox__step__bigbuttons'>
          <button
            className={`${graphConfiguration.burndownSettings.dataSettings.time === 'LAST_YEAR' ? 'selected' : 'not_selected'} small`}
            onClick={() => handleSelectedTime('LAST_YEAR')}
          >
            <p>Last year</p>
          </button>
          <button
            className={`${graphConfiguration.burndownSettings.dataSettings.time === 'CUSTOM_YEAR' ? 'selected' : 'not_selected'} small`}
            onClick={() => handleSelectedTime('CUSTOM_YEAR')}
          >
            <p>Custom year</p>
          </button>
        </div>
      );
    }
    return (
      <div className='creategraphbox__step__bigbuttons'>
        <button
          className={`${graphConfiguration.burndownSettings.dataSettings.time === 'LAST_MONTH' ? 'selected' : 'not_selected'} small`}
          onClick={() => handleSelectedTime('LAST_MONTH')}
        >
          <p>Last month</p>
        </button>
        <button
          className={`${graphConfiguration.burndownSettings.dataSettings.time === 'CUSTOM_MONTH' ? 'selected' : 'not_selected'} small`}
          onClick={() => handleSelectedTime('CUSTOM_MONTH')}
        >
          <p>Custom month</p>
        </button>
      </div>
    );
  }

  return (
    <div className='creategraphbox__stepcontainer'>
      <div className='creategraphbox__stepcontent'>
        <div className='creategraphbox__stepgraycontainer'>
          <h2>Visualization</h2>
          <p>How do you want to group your incomes?</p>
          {renderIncomeGroupingButtons()}
        </div>
        <div className='creategraphbox__stepgraycontainer'>
          <h2>Time</h2>
          <p>Select the date you want to see your data</p>
          {renderTimeButtons()}
          {graphConfiguration.flowGraphSettings.dataSettings.time === 'CUSTOM_MONTH' && renderTimeMonthPicker()}
          {graphConfiguration.flowGraphSettings.dataSettings.time === 'CUSTOM_YEAR' && renderTimeYearPicker()}
        </div>
      </div>
      <div className='creategraphbox__arrows'>
        <button className='creategraphbox__button back' onClick={gotoBack} disabled={false}>
          Back
        </button>
        <button className='creategraphbox__button next create_graph' onClick={handleCreateGraph}>
          Create chart
        </button>
      </div>
    </div>
  );
}