import '../../css/CreateGraphBox.css';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { format } from 'date-fns'; // Recommended for easy date formatting
import { useState } from 'react';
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

  // Date picker
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(null);
  const onDatePickerChange = (dates) => {
    const [start, end] = dates;
    const startFormatted = (start !== null) ? start.toISOString().split('T')[0] : null;
    const endFormatted = (end !== null) ? end.toISOString().split('T')[0] : null;
    setStartDate(start);
    setEndDate(end);
    handleSelectedCustomDates(startFormatted, endFormatted)
  };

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

  const handleSelectedCustomDates = (startDate, endDate) => {
    onUpdateGraphConfig({
      flowGraphSettings: {
        ...graphConfiguration.flowGraphSettings,
        dataSettings: {
          ...graphConfiguration.flowGraphSettings.dataSettings,
          customStartDate: startDate,
          customEndDate: endDate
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

  const renderDatePicker = () => {
    return (
      <div className='customdatepicker'>
        <DatePicker
          selected={startDate}
          onChange={onDatePickerChange}
          startDate={startDate}
          endDate={endDate}
          selectsRange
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
    const currentTime = graphConfiguration.flowGraphSettings.dataSettings.time;
    return (
      <div className='creategraphbox__step__bigbuttons'>
        <button
          className={`${currentTime === 'LAST_MONTH' ? 'selected' : 'not_selected'} small`}
          onClick={() => handleSelectedTime(currentTime === 'LAST_MONTH' ? 'NO_TIME' : 'LAST_MONTH')}
        >
          <p>Last month</p>
        </button>
        <button
          className={`${currentTime === 'LAST_YEAR' ? 'selected' : 'not_selected'} small`}
          onClick={() => handleSelectedTime(currentTime === 'LAST_YEAR' ? 'NO_TIME' : 'LAST_YEAR')}
        >
          <p>Last Year</p>
        </button>
        <button
          className={`${currentTime === 'CUSTOM_MONTH' ? 'selected' : 'not_selected'} small`}
          onClick={() => handleSelectedTime(currentTime === 'CUSTOM_MONTH' ? 'NO_TIME' : 'CUSTOM_MONTH')}
        >
          <p>Custom month</p>
        </button>
        <button
          className={`${currentTime === 'CUSTOM_YEAR' ? 'selected' : 'not_selected'} small`}
          onClick={() => handleSelectedTime(currentTime === 'CUSTOM_YEAR' ? 'NO_TIME' : 'CUSTOM_YEAR')}
        >
          <p>Custom year</p>
        </button>
        <button
          className={`${currentTime === 'CUSTOM' ? 'selected' : 'not_selected'} small`}
          onClick={() => handleSelectedTime(currentTime === 'CUSTOM' ? 'NO_TIME' : 'CUSTOM')}
        >
          <p>Custom time</p>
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
          {graphConfiguration.flowGraphSettings.dataSettings.time === 'CUSTOM' && renderDatePicker()}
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