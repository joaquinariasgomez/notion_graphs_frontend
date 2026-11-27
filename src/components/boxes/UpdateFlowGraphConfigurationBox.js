import '../../css/UpdateGraphConfigurationBox.css';
import { useState } from "react";
import { useGlobalStateValue } from "../../context/GlobalStateProvider";
import { actionTypes } from "../../context/globalReducer";
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';
import DoneIcon from '@mui/icons-material/Done';
import { updateGraphConfiguration } from '../../api/RequestUtils';
import { getGraphTitleFromConfiguration } from '../graphsdisplay/GraphsDisplayUtils';

export default function UpdateFlowGraphConfigurationBox() {

  // Context
  const [{ userJWTCookie, editingGraphConfiguration, graphs }, dispatch] = useGlobalStateValue();

  const [isEditingCustomTitle, setIsEditingCustomTitle] = useState(false);
  const [temporalCustomTitle, setTemporalCustomTitle] = useState("");

  const closeBox = () => {
    dispatch({
      type: actionTypes.CLOSE_ACTIVE_BOX
    });
  }

  const handleUpdateGraphConfiguration = async () => {
    closeBox();
    const graphConfigId = editingGraphConfiguration.id;
    const graphToUpdate = graphs.find(
      (graph) => graph.graphConfiguration.id === graphConfigId
    );

    if (graphToUpdate) {
      const updatedGraph = {
        ...graphToUpdate,
        graphConfiguration: editingGraphConfiguration
      };
      dispatch({
        type: actionTypes.UPDATE_GRAPH,
        payload: {
          id: graphConfigId,
          data: updatedGraph
        }
      });
      try {
        await updateGraphConfiguration(userJWTCookie, graphConfigId, editingGraphConfiguration);
      } catch (error) {
        // TODO: handle exception
      } finally { }
    }
  }

  const handleClickEditCustomTitle = () => {
    setTemporalCustomTitle(renderCustomTitleText());
    setIsEditingCustomTitle(true);
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleDoneEditClick();
    }
  };

  const handleInputChange = (e) => {
    setTemporalCustomTitle(e.target.value);
  };

  const handleCancelEditClick = () => {
    setIsEditingCustomTitle(false);
  }

  const handleSelectedIncomeGrouping = (incomeGrouping) => {
    const vis = editingGraphConfiguration.flowGraphSettings.visualizationSettings;
    dispatch({
      type: actionTypes.SET_EDITING_GRAPH_CONFIGURATION,
      value: {
        ...editingGraphConfiguration,
        flowGraphSettings: {
          ...editingGraphConfiguration.flowGraphSettings,
          visualizationSettings: {
            ...vis,
            incomeGrouping
          }
        }
      }
    })
  }

  const handleDoneEditClick = () => {
    setIsEditingCustomTitle(false);
    if (temporalCustomTitle !== null && temporalCustomTitle !== "") {
      const newEditingGraphConfiguration = {
        ...editingGraphConfiguration,
        customTitle: temporalCustomTitle
      };
      dispatch({
        type: actionTypes.SET_EDITING_GRAPH_CONFIGURATION,
        value: newEditingGraphConfiguration
      });
    }
  }

  const renderCustomTitleText = () => {
    const textValue = editingGraphConfiguration.customTitle;
    if (textValue === null) {
      return getGraphTitleFromConfiguration(editingGraphConfiguration);
    } else {
      return textValue;
    }
  }

  const renderEditCustomTitle = () => {
    return (
      <div className='editcustomtitle__container'>
        {isEditingCustomTitle ? (
          <>
            <input
              type="text"
              value={temporalCustomTitle}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder='Edit title...'
              autoFocus
            />
            <button onClick={handleCancelEditClick}>
              <CloseIcon style={{ color: '#000000' }} />
            </button>
            <button onClick={handleDoneEditClick}>
              <DoneIcon style={{ color: '#000000' }} />
            </button>
          </>
        ) : (
          <>
            <h2>{renderCustomTitleText()}</h2>
            <button onClick={handleClickEditCustomTitle}>
              <EditIcon style={{ color: '#000000' }} />
            </button>
          </>
        )}
      </div>
    );
  }

  const renderHeading = () => {
    return (
      <div className='creategraphbox__heading last_step'>
        <h2>Flow Graph</h2>
        {renderEditCustomTitle()}
      </div>
    );
  }

  const renderContent = () => {
    return (
      <>
        <div className='creategraphbox__stepgraycontainer'>
          <h2>Visualization</h2>
          {renderVisualizationButtons()}
        </div>
      </>
    );
  }

  const renderVisualizationButtons = () => {
    return (
      <div className='creategraphbox__step__bigbuttons'>
        <button
          className={`${editingGraphConfiguration.flowGraphSettings.visualizationSettings.incomeGrouping === 'INCOME_SOURCE' ? 'selected' : 'not_selected'} small`}
          onClick={() => handleSelectedIncomeGrouping('INCOME_SOURCE')}
        >
          <p>Group by income source</p>
        </button>
        <button
          className={`${editingGraphConfiguration.flowGraphSettings.visualizationSettings.incomeGrouping === 'BANK_ACCOUNT' ? 'selected' : 'not_selected'} small`}
          onClick={() => handleSelectedIncomeGrouping('BANK_ACCOUNT')}
        >
          <p>Group by bank account</p>
        </button>
      </div>
    );
  }

  return (
    <div className='box__backdrop' onClick={closeBox}>
      <div className='creategraphbox__container' onClick={e => { e.stopPropagation(); }}>
        <button className='creategraphbox__cancelbutton' onClick={closeBox}>
          <CloseRoundedIcon fontSize='medium' />
        </button>
        <h1>Edit Flow Graph</h1>
        <div className='creategraphbox__stepcontainer'>
          <div className='creategraphbox__stepcontent'>
            {renderHeading()}
            {renderContent()}
          </div>
          <div className='creategraphbox__arrows'>
            <button className='creategraphbox__button cancel' onClick={closeBox}>
              Cancel
            </button>
            <button className='creategraphbox__button next create_graph' onClick={handleUpdateGraphConfiguration}>
              Update graph
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
