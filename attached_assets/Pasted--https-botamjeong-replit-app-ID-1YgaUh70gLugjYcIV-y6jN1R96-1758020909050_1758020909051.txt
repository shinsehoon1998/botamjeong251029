/**
 * 보탐정(https://botamjeong.replit.app) 구글 스프레드시트 연동 스크립트
 * 스프레드시트 ID: 1YgaUh70gLugjYcIV_y6jN1R96aEbEcRNb4Sr5OSkOdw
 * 
 * 설정 방법:
 * 1. script.google.com에서 새 프로젝트 생성
 * 2. 이 코드를 붙여넣고 저장
 * 3. setupInitialSheet() 함수를 한 번 실행
 * 4. 웹앱으로 배포 (실행: 나, 액세스: 모든 사용자)
 * 5. 배포된 웹앱 URL을 보탐정 앱에 설정
 */

// ===== 설정 =====
const SPREADSHEET_ID = '1YgaUh70gLugjYcIV_y6jN1R96aEbEcRNb4Sr5OSkOdw';
const BOTAMJEONG_URL = 'https://botamjeong.replit.app';

// 시트 이름들
const SHEETS = {
  SURVEY: '설문_응답',
  ANALYSIS: '분석_결과', 
  PHONE_LOG: '전화_문의'
};

/**
 * 초기 스프레드시트 설정
 * 이 함수를 한 번 실행하여 필요한 시트들과 헤더를 생성합니다.
 */
function setupInitialSheet() {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    
    // 기존 시트 정리
    const existingSheets = ss.getSheets();
    if (existingSheets.length === 1 && existingSheets[0].getName() === 'Sheet1') {
      existingSheets[0].setName(SHEETS.SURVEY);
    }
    
    // 설문 응답 시트 설정
    let surveySheet = ss.getSheetByName(SHEETS.SURVEY);
    if (!surveySheet) {
      surveySheet = ss.insertSheet(SHEETS.SURVEY);
    }
    
    // 설문 응답 헤더
    const surveyHeaders = [
      '응답시간', 'ID', '병원방문', '성별', '지역', '보험료구간', 
      '생년월일', '보험종류', '이름', '전화번호', '상담시간', '점수', '평균보험료'
    ];
    
    if (surveySheet.getLastRow() === 0) {
      surveySheet.getRange(1, 1, 1, surveyHeaders.length).setValues([surveyHeaders]);
      surveySheet.getRange(1, 1, 1, surveyHeaders.length)
        .setFontWeight('bold')
        .setBackground('#4285F4')
        .setFontColor('#FFFFFF');
    }
    
    // 분석 결과 시트 설정  
    let analysisSheet = ss.getSheetByName(SHEETS.ANALYSIS);
    if (!analysisSheet) {
      analysisSheet = ss.insertSheet(SHEETS.ANALYSIS);
    }
    
    const analysisHeaders = [
      '분석시간', '설문ID', '점수', '또래평균', '차이', '연령', '연령그룹', 
      '추천사항1', '추천사항2', '추천사항3', '추천사항4'
    ];
    
    if (analysisSheet.getLastRow() === 0) {
      analysisSheet.getRange(1, 1, 1, analysisHeaders.length).setValues([analysisHeaders]);
      analysisSheet.getRange(1, 1, 1, analysisHeaders.length)
        .setFontWeight('bold')
        .setBackground('#34A853')
        .setFontColor('#FFFFFF');
    }
    
    // 전화 문의 로그 시트 설정
    let phoneSheet = ss.getSheetByName(SHEETS.PHONE_LOG);
    if (!phoneSheet) {
      phoneSheet = ss.insertSheet(SHEETS.PHONE_LOG);
    }
    
    const phoneHeaders = [
      '문의시간', '설문ID', '이름', '전화번호', '문의방법', 'IP주소', '페이지경로'
    ];
    
    if (phoneSheet.getLastRow() === 0) {
      phoneSheet.getRange(1, 1, 1, phoneHeaders.length).setValues([phoneHeaders]);
      phoneSheet.getRange(1, 1, 1, phoneHeaders.length)
        .setFontWeight('bold')
        .setBackground('#EA4335')
        .setFontColor('#FFFFFF');
    }
    
    // 자동 필터는 나중에 데이터가 추가되면 수동으로 설정
    // (초기 설정에서는 헤더만 있으므로 필터 생성하지 않음)
    
    // 컬럼 너비 자동 조정
    surveySheet.autoResizeColumns(1, surveyHeaders.length);
    analysisSheet.autoResizeColumns(1, analysisHeaders.length);
    phoneSheet.autoResizeColumns(1, phoneHeaders.length);
    
    Logger.log('✅ 스프레드시트 초기 설정 완료');
    return '스프레드시트 초기 설정이 완료되었습니다.';
    
  } catch (error) {
    Logger.log('❌ 초기 설정 오류: ' + error.toString());
    throw error;
  }
}

/**
 * 웹앱 POST 요청 처리 - 보탐정 앱에서 데이터 수신
 */
function doPost(e) {
  try {
    Logger.log('🔥 doPost 호출됨');
    
    if (!e || !e.postData || !e.postData.contents) {
      Logger.log('❌ postData가 없습니다');
      return ContentService
        .createTextOutput(JSON.stringify({ 
          success: false, 
          error: '데이터가 없습니다.' 
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    Logger.log('📨 받은 데이터: ' + e.postData.contents);
    
    const data = JSON.parse(e.postData.contents);
    const { action, payload } = data;
    
    Logger.log('🎯 액션: ' + action);
    
    let result = { success: false, message: '알 수 없는 액션입니다.' };
    
    switch (action) {
      case 'survey_complete':
        result = handleSurveyComplete(payload);
        break;
        
      case 'phone_inquiry':
        result = handlePhoneInquiry(payload);
        break;
        
      case 'get_stats':
        result = getStatistics();
        break;
        
      default:
        result = { success: false, message: '지원하지 않는 액션입니다: ' + action };
    }
    
    Logger.log('✅ 결과: ' + JSON.stringify(result));
    
    return ContentService
      .createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    Logger.log('❌ doPost 오류: ' + error.toString());
    Logger.log('❌ 스택: ' + error.stack);
    return ContentService
      .createTextOutput(JSON.stringify({ 
        success: false, 
        error: '서버 오류: ' + error.message 
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * 웹앱 GET 요청 처리 - 통계 조회
 */
function doGet(e) {
  try {
    const action = e.parameter.action || 'stats';
    let result = {};
    
    switch (action) {
      case 'stats':
        result = getStatistics();
        break;
        
      case 'recent':
        const limit = parseInt(e.parameter.limit) || 20;
        result = getRecentData(limit);
        break;
        
      case 'export':
        result = exportData();
        break;
        
      default:
        result = { error: '알 수 없는 액션: ' + action };
    }
    
    return ContentService
      .createTextOutput(JSON.stringify(result, null, 2))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    Logger.log('❌ doGet 오류: ' + error.toString());
    return ContentService
      .createTextOutput(JSON.stringify({ 
        error: '조회 오류: ' + error.message 
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * 설문 완료 데이터 처리
 */
function handleSurveyComplete(payload) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const surveySheet = ss.getSheetByName(SHEETS.SURVEY);
    const analysisSheet = ss.getSheetByName(SHEETS.ANALYSIS);
    
    if (!surveySheet || !analysisSheet) {
      throw new Error('시트를 찾을 수 없습니다. 먼저 setupInitialSheet()를 실행하세요.');
    }
    
    const now = new Date();
    const surveyId = payload.surveyId || generateId();
    
    // 설문 응답 데이터 저장
    const surveyRow = [
      now,                                                    // 응답시간
      surveyId,                                              // ID
      payload.hospitalVisits || '',                          // 병원방문
      payload.gender || '',                                  // 성별
      payload.region || '',                                  // 지역
      payload.premiumRange || '',                           // 보험료구간
      payload.birthDate || '',                              // 생년월일
      Array.isArray(payload.insuranceTypes) ? 
        payload.insuranceTypes.join(', ') : '',             // 보험종류
      payload.name || '',                                   // 이름
      payload.phone || '',                                  // 전화번호
      payload.consultationTime || '',                       // 상담시간
      payload.analysis?.score || 0,                         // 점수
      payload.analysis?.peerAverage || 0                    // 평균보험료
    ];
    
    surveySheet.appendRow(surveyRow);
    
    // 분석 결과 데이터 저장 (있는 경우)
    if (payload.analysis) {
      const recommendations = payload.analysis.recommendations || [];
      const analysisRow = [
        now,                                    // 분석시간
        surveyId,                              // 설문ID
        payload.analysis.score || 0,           // 점수
        payload.analysis.peerAverage || 0,     // 또래평균
        payload.analysis.difference || 0,      // 차이
        payload.analysis.age || 0,            // 연령
        payload.analysis.ageGroup || '',       // 연령그룹
        recommendations[0] || '',              // 추천사항1
        recommendations[1] || '',              // 추천사항2
        recommendations[2] || '',              // 추천사항3
        recommendations[3] || ''               // 추천사항4
      ];
      
      analysisSheet.appendRow(analysisRow);
    }
    
    // 데이터 포맷팅
    const lastSurveyRow = surveySheet.getLastRow();
    surveySheet.getRange(lastSurveyRow, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    surveySheet.getRange(lastSurveyRow, 12, 1, 2).setNumberFormat('#,##0');
    
    if (payload.analysis) {
      const lastAnalysisRow = analysisSheet.getLastRow();
      analysisSheet.getRange(lastAnalysisRow, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
      analysisSheet.getRange(lastAnalysisRow, 3, 1, 3).setNumberFormat('#,##0');
    }
    
    Logger.log(`✅ 설문 데이터 저장 완료: ${surveyId}`);
    
    return {
      success: true,
      message: '설문 데이터가 성공적으로 저장되었습니다.',
      surveyId: surveyId,
      timestamp: now.toISOString()
    };
    
  } catch (error) {
    Logger.log('❌ 설문 데이터 저장 오류: ' + error.toString());
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * 전화 문의 로그 처리
 */
function handlePhoneInquiry(payload) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const phoneSheet = ss.getSheetByName(SHEETS.PHONE_LOG);
    
    if (!phoneSheet) {
      throw new Error('전화 문의 시트를 찾을 수 없습니다.');
    }
    
    const now = new Date();
    const phoneRow = [
      now,                              // 문의시간
      payload.surveyId || '',          // 설문ID
      payload.name || '미제공',         // 이름  
      payload.phone || '1660-2426',    // 전화번호
      payload.method || 'button_click', // 문의방법
      payload.ip || '',                // IP주소
      payload.page || ''               // 페이지경로
    ];
    
    phoneSheet.appendRow(phoneRow);
    phoneSheet.getRange(phoneSheet.getLastRow(), 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    
    Logger.log(`✅ 전화 문의 로그 저장: ${payload.name || '익명'}`);
    
    return {
      success: true,
      message: '전화 문의가 기록되었습니다.',
      timestamp: now.toISOString()
    };
    
  } catch (error) {
    Logger.log('❌ 전화 문의 로그 오류: ' + error.toString());
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * 통계 데이터 조회
 */
function getStatistics() {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const surveySheet = ss.getSheetByName(SHEETS.SURVEY);
    const phoneSheet = ss.getSheetByName(SHEETS.PHONE_LOG);
    
    if (!surveySheet || !phoneSheet) {
      return { error: '시트를 찾을 수 없습니다.' };
    }
    
    // 설문 데이터 분석
    const surveyData = surveySheet.getDataRange().getValues();
    const phoneData = phoneSheet.getDataRange().getValues();
    
    // 헤더 제외
    const surveys = surveyData.slice(1);
    const phoneCalls = phoneData.slice(1);
    
    // 기본 통계
    const totalSurveys = surveys.length;
    const totalPhoneCalls = phoneCalls.length;
    
    // 점수 분석
    const scores = surveys.map(row => row[11]).filter(score => score > 0);
    const avgScore = scores.length > 0 ? 
      scores.reduce((sum, score) => sum + score, 0) / scores.length : 0;
    
    // 지역별 분석
    const regionStats = {};
    surveys.forEach(row => {
      const region = row[4] || '미지정';
      regionStats[region] = (regionStats[region] || 0) + 1;
    });
    
    // 성별 분석
    const genderStats = {};
    surveys.forEach(row => {
      const gender = row[3] || '미지정';
      genderStats[gender] = (genderStats[gender] || 0) + 1;
    });
    
    // 보험료 구간 분석
    const premiumStats = {};
    surveys.forEach(row => {
      const premium = row[5] || '미지정';
      premiumStats[premium] = (premiumStats[premium] || 0) + 1;
    });
    
    // 오늘 통계
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const todaySurveys = surveys.filter(row => new Date(row[0]) >= todayStart).length;
    const todayPhones = phoneCalls.filter(row => new Date(row[0]) >= todayStart).length;
    
    // 최근 7일 통계
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const weekSurveys = surveys.filter(row => new Date(row[0]) >= weekAgo).length;
    const weekPhones = phoneCalls.filter(row => new Date(row[0]) >= weekAgo).length;
    
    return {
      success: true,
      data: {
        overview: {
          totalSurveys,
          totalPhoneCalls,
          averageScore: Math.round(avgScore * 10) / 10,
          conversionRate: totalSurveys > 0 ? 
            Math.round((totalPhoneCalls / totalSurveys) * 100 * 10) / 10 : 0
        },
        today: {
          surveys: todaySurveys,
          phoneCalls: todayPhones
        },
        week: {
          surveys: weekSurveys,
          phoneCalls: weekPhones
        },
        demographics: {
          regions: regionStats,
          genders: genderStats,
          premiumRanges: premiumStats
        },
        recentSurveys: surveys.slice(-5).map(row => ({
          time: row[0],
          name: row[8] || '익명',
          region: row[4],
          score: row[11]
        })).reverse()
      },
      timestamp: new Date().toISOString()
    };
    
  } catch (error) {
    Logger.log('❌ 통계 조회 오류: ' + error.toString());
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * 최근 데이터 조회
 */
function getRecentData(limit = 20) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const surveySheet = ss.getSheetByName(SHEETS.SURVEY);
    
    const data = surveySheet.getDataRange().getValues();
    const headers = data[0];
    const rows = data.slice(1);
    
    const recentRows = rows.slice(-limit).reverse();
    
    const recentData = recentRows.map(row => {
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = row[index];
      });
      return obj;
    });
    
    return {
      success: true,
      data: recentData,
      count: recentData.length
    };
    
  } catch (error) {
    Logger.log('❌ 최근 데이터 조회 오류: ' + error.toString());
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * 데이터 내보내기 (CSV)
 */
function exportData() {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const surveySheet = ss.getSheetByName(SHEETS.SURVEY);
    
    const data = surveySheet.getDataRange().getValues();
    
    // CSV 형태로 변환
    const csvContent = data.map(row => 
      row.map(cell => {
        if (typeof cell === 'string' && cell.includes(',')) {
          return `"${cell}"`;
        }
        return cell;
      }).join(',')
    ).join('\n');
    
    // 파일 생성 (선택사항)
    const blob = Utilities.newBlob(csvContent, 'text/csv', '보탐정_데이터_export.csv');
    
    return {
      success: true,
      data: csvContent,
      rowCount: data.length - 1, // 헤더 제외
      message: 'CSV 데이터 생성 완료'
    };
    
  } catch (error) {
    Logger.log('❌ 데이터 내보내기 오류: ' + error.toString());
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * 응답 생성 헬퍼 함수
 */
function createResponse(data, headers = {}) {
  try {
    const response = ContentService.createTextOutput(JSON.stringify(data));
    response.setMimeType(ContentService.MimeType.JSON);
    
    // CORS 헤더 설정 (선택사항)
    if (headers && typeof headers === 'object') {
      Object.keys(headers).forEach(key => {
        try {
          response.setHeader(key, headers[key]);
        } catch (headerError) {
          Logger.log('헤더 설정 오류: ' + headerError.toString());
        }
      });
    }
    
    return response;
  } catch (error) {
    Logger.log('응답 생성 오류: ' + error.toString());
    return ContentService
      .createTextOutput(JSON.stringify({
        success: false,
        error: '응답 생성 실패'
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * 고유 ID 생성
 */
function generateId() {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `BT_${timestamp}_${random}`.toUpperCase();
}

/**
 * 자동 백업 함수 (매일 실행)
 */
function dailyBackup() {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const today = Utilities.formatDate(new Date(), 'GMT+9', 'yyyyMMdd');
    const backupName = `보탐정_백업_${today}`;
    
    const backupFile = ss.copy(backupName);
    Logger.log(`✅ 백업 완료: ${backupName} (ID: ${backupFile.getId()})`);
    
    return backupFile.getId();
    
  } catch (error) {
    Logger.log('❌ 백업 오류: ' + error.toString());
    return null;
  }
}

/**
 * 주간 보고서 생성
 */
function weeklyReport() {
  try {
    const stats = getStatistics();
    
    if (!stats.success) {
      throw new Error('통계 조회 실패');
    }
    
    const report = `
📊 보탐정 주간 보고서
===================
기간: ${Utilities.formatDate(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), 'GMT+9', 'yyyy-MM-dd')} ~ ${Utilities.formatDate(new Date(), 'GMT+9', 'yyyy-MM-dd')}

🎯 핵심 지표:
• 총 설문 완료: ${stats.data.overview.totalSurveys}건
• 전화 문의: ${stats.data.overview.totalPhoneCalls}건  
• 전환율: ${stats.data.overview.conversionRate}%
• 평균 점수: ${stats.data.overview.averageScore}점

📈 주간 활동:
• 이번 주 설문: ${stats.data.week.surveys}건
• 이번 주 전화문의: ${stats.data.week.phoneCalls}건

🏙️ 지역별 현황:
${Object.entries(stats.data.demographics.regions)
  .map(([region, count]) => `• ${region}: ${count}건`)
  .join('\n')}

👥 성별 현황:
${Object.entries(stats.data.demographics.genders)
  .map(([gender, count]) => `• ${gender}: ${count}건`)  
  .join('\n')}

💰 보험료 구간별:
${Object.entries(stats.data.demographics.premiumRanges)
  .map(([range, count]) => `• ${range}: ${count}건`)
  .join('\n')}
`;
    
    Logger.log(report);
    
    // 이메일 발송 (필요시 활성화)
    // GmailApp.sendEmail('admin@example.com', '보탐정 주간 보고서', report);
    
    return report;
    
  } catch (error) {
    Logger.log('❌ 주간 보고서 생성 오류: ' + error.toString());
    return null;
  }
}

/**
 * 트리거 설정 함수 (한 번만 실행)
 */
function setupTriggers() {
  try {
    // 기존 트리거 삭제
    const triggers = ScriptApp.getProjectTriggers();
    triggers.forEach(trigger => ScriptApp.deleteTrigger(trigger));
    
    // 매일 오전 2시 백업
    ScriptApp.newTrigger('dailyBackup')
      .timeBased()
      .everyDays(1)
      .atHour(2)
      .create();
    
    // 매주 월요일 오전 9시 보고서
    ScriptApp.newTrigger('weeklyReport')
      .timeBased()
      .onWeekDay(ScriptApp.WeekDay.MONDAY)
      .atHour(9)
      .create();
    
    Logger.log('✅ 트리거 설정 완료');
    return '자동화 트리거가 설정되었습니다.';
    
  } catch (error) {
    Logger.log('❌ 트리거 설정 오류: ' + error.toString());
    throw error;
  }
}

/**
 * 테스트 함수 - 스크립트 작동 확인용
 */
function testConnection() {
  try {
    Logger.log('🧪 테스트 함수 시작');
    
    // 테스트 데이터
    const testPayload = {
      surveyId: 'TEST_' + Date.now(),
      hospitalVisits: 'yes',
      gender: 'female',
      region: '서울',
      premiumRange: '100k-150k',
      birthDate: '900101',
      insuranceTypes: ['health', 'life'],
      name: '테스트사용자',
      phone: '010-0000-0000',
      consultationTime: 'afternoon',
      analysis: {
        score: 75,
        peerAverage: 150000,
        difference: -25000,
        age: 34,
        ageGroup: '30대',
        recommendations: [
          '실손보험 보장 강화를 권장합니다.',
          '생명보험 가입을 검토해보세요.',
          '현재 보험료가 적정 수준입니다.'
        ]
      }
    };
    
    Logger.log('📝 테스트 데이터:', JSON.stringify(testPayload, null, 2));
    
    // 설문 완료 테스트
    Logger.log('🔄 설문 완료 테스트 시작');
    const surveyResult = handleSurveyComplete(testPayload);
    Logger.log('✅ 설문 저장 테스트 결과:', surveyResult);
    
    // 전화 문의 테스트  
    Logger.log('🔄 전화 문의 테스트 시작');
    const phoneResult = handlePhoneInquiry({
      surveyId: testPayload.surveyId,
      name: testPayload.name,
      method: 'test_button',
      page: '/results'
    });
    Logger.log('📞 전화 문의 테스트 결과:', phoneResult);
    
    // 통계 조회 테스트
    Logger.log('🔄 통계 조회 테스트 시작');
    const statsResult = getStatistics();
    Logger.log('📊 통계 조회 테스트 결과:', statsResult.success);
    
    Logger.log('🎉 모든 테스트 완료');
    return {
      success: true,
      message: '모든 테스트가 성공적으로 완료되었습니다!',
      results: {
        survey: surveyResult,
        phone: phoneResult,
        stats: statsResult
      }
    };
    
  } catch (error) {
    Logger.log('❌ 테스트 오류: ' + error.toString());
    Logger.log('❌ 오류 스택: ' + error.stack);
    return {
      success: false,
      error: error.message,
      stack: error.stack
    };
  }
}