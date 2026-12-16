import { Component, OnDestroy } from '@angular/core';
import { BehaviorSubject, Subscription } from 'rxjs';
import { DataService } from 'src/app/services/data.service';
import { FormulaService } from 'src/app/services/formula.service';
import { UrlService } from 'src/app/services/url.service';
import { VarianceService } from 'src/app/services/variance.service';
import { summarySection } from 'src/app/shared/components/accordion/summary-section/summary-section.component';
import { Constants } from 'src/app/shared/utils/constants';
import { Utils } from 'src/app/shared/utils/utils';

@Component({
    selector: 'app-frontcountry-camping-accordion',
    templateUrl: './frontcountry-camping-accordion.component.html',
    styleUrls: ['./frontcountry-camping-accordion.component.scss'],
    standalone: false
})
export class FrontcountryCampingAccordionComponent implements OnDestroy {
  private subscriptions = new Subscription();

  public icons = Constants.iconUrls;
  public data;
  public summaries: summarySection[] = [];
  public activity = 'Frontcountry Camping';
  public variance = new BehaviorSubject(null);
  public utils = new Utils();

  constructor(
    protected dataService: DataService,
    protected formulaService: FormulaService,
    protected urlService: UrlService,
    protected varianceService: VarianceService
  ) {
    this.subscriptions.add(
      dataService
        .watchItem(Constants.dataIds.ACCORDION_FRONTCOUNTRY_CAMPING)
        .subscribe((res) => {
          this.data = res;
          this.buildAccordion();
        })
    );
    let params = { ...this.urlService.getQueryParams() };
    params['activity'] = this.activity;
    this.varianceService.fetchVariance(params);
    this.subscriptions.add(
      this.dataService.watchItem(`variance-${this.activity}`).subscribe((res) => {
        if (!res?.resolved && !res?.notes) {
          const fields = this.utils.formatVarianceList(res?.fields);
          if (Object.keys(fields)?.length > 0) {
            this.variance.next(fields);
          } else {
            this.variance.next(false);
          }
        } else {
          this.variance.next(false);
        }
      })
    );
  }

  buildAccordion() {
    const hasSecondCarsFormerly = this.data?.secondCarsAttendanceStandard || this.data?.secondCarsAttendanceSocial ||  this.data?.secondCarsAttendanceSenior;
    const hasPartiesFormerly = this.data?.campingPartyNightsAttendanceStandard || this.data?.campingPartyNightsAttendanceSocial ||  this.data?.campingPartyNightsAttendanceLongStay;
    this.summaries = [
      {
        title: 'Camping party nights',
      },
      ...(hasPartiesFormerly ? [{
        isLegacy: this.data?.isLegacy || false,
        attendanceLabel: 'Total attendance (people)',
        attendanceSumLabel: 'Total camping party nights',
        attendanceItems: [
          {
            itemName: 'Standard parties',
            value: this.data?.campingPartyNightsAttendanceStandard,
            variance: this.variance?.value?.hasOwnProperty('campingPartyNightsAttendanceStandard')
          },
          {
            itemName: 'Social Services Camping Fee Exemption (SSCFE) parties',
            value: this.data?.campingPartyNightsAttendanceSocial,
            variance: this.variance?.value?.hasOwnProperty('campingPartyNightsAttendanceSocial')
          },
          {
            itemName: 'Long stay parties',
            value: this.data?.campingPartyNightsAttendanceLongStay,
            variance: this.variance?.value?.hasOwnProperty('campingPartyNightsAttendanceLongStay')
          },
        ],
        attendanceSum: this.formulaService.frontcountryCampingPartyAttendance(
          [
            this.data?.campingPartyNightsAttendanceStandard,
            this.data?.campingPartyNightsAttendanceSocial,
            this.data?.campingPartyNightsAttendanceLongStay,
          ]),
        attendanceTotal:
          this.formulaService.frontcountryCampingPartyAttendance([
            this.data?.campingPartyNightsAttendanceStandard,
            this.data?.campingPartyNightsAttendanceSocial,
            this.data?.campingPartyNightsAttendanceLongStay,
          ], this.data?.config?.attendanceModifier),
      }] : []),
      {
        isLegacy: this.data?.isLegacy || false,
        subtitle: 'Winter rate parties',
        attendanceLabel: 'Total attendance (people)',
        attendanceItems: [

          {
            itemName: 'Standard parties',
            value: this.data?.winterCampingPartyNightsAttendanceStandard,
            variance: this.variance?.value?.hasOwnProperty('winterCampingPartyNightsAttendanceStandard')
          },
          {
            itemName: 'Social Services Camping Fee Exemption (SSCFE) parties',
            value: this.data?.winterCampingPartyNightsAttendanceSocial,
            variance: this.variance?.value?.hasOwnProperty('winterCampingPartyNightsAttendanceSocial')
          },
        ]
      },
      {
        isLegacy: this.data?.isLegacy || false,
        subtitle: 'Off-season rate parties',
        attendanceLabel: 'Total attendance (people)',
        attendanceItems: [

          {
            itemName: 'Standard parties',
            value: this.data?.offSeasonCampingPartyNightsAttendanceStandard,
            variance: this.variance?.value?.hasOwnProperty('offSeasonCampingPartyNightsAttendanceStandard')
          },
          {
            itemName: 'Senior parties',
            value: this.data?.offSeasonCampingPartyNightsAttendanceSenior,
            variance: this.variance?.value?.hasOwnProperty('offSeasonCampingPartyNightsAttendanceSenior')
          },
          {
            itemName: 'Social Services Camping Fee Exemption (SSCFE) parties',
            value: this.data?.offSeasonCampingPartyNightsAttendanceSocial,
            variance: this.variance?.value?.hasOwnProperty('offSeasonCampingPartyNightsAttendanceSocial')
          },
          {
            itemName: 'Long stay parties',
            value: this.data?.offSeasonCampingPartyNightsAttendanceLongStay,
            variance: this.variance?.value?.hasOwnProperty('offSeasonCampingPartyNightsAttendanceLongStay')
          },
        ]
      },
      {
        isLegacy: this.data?.isLegacy || false,
        subtitle: 'Summer rate parties',
        attendanceLabel: 'Total attendance (people)',
        attendanceSumLabel: 'Total camping party nights',
        attendanceItems: [
          {
            itemName: 'Standard parties',
            value: this.data?.summerCampingPartyNightsAttendanceStandard,
            variance: this.variance?.value?.hasOwnProperty('summerCampingPartyNightsAttendanceStandard')
          },
          {
            itemName: 'Social Services Camping Fee Exemption (SSCFE) parties',
            value: this.data?.summerCampingPartyNightsAttendanceSocial,
            variance: this.variance?.value?.hasOwnProperty('summerCampingPartyNightsAttendanceSocial')
          },
          {
            itemName: 'Long stay parties',
            value: this.data?.summerCampingPartyNightsAttendanceLongStay,
            variance: this.variance?.value?.hasOwnProperty('summerCampingPartyNightsAttendanceLongStay')
          },
        ],
        attendanceSum: this.formulaService.frontcountryCampingPartyAttendance(
          [
            this.data?.winterCampingPartyNightsAttendanceStandard,
            this.data?.winterCampingPartyNightsAttendanceSocial,
            this.data?.offSeasonCampingPartyNightsAttendanceStandard,
            this.data?.offSeasonCampingPartyNightsAttendanceSocial,
            this.data?.offSeasonCampingPartyNightsAttendanceLongStay,
            this.data?.offSeasonCampingPartyNightsAttendanceSenior,
            this.data?.summerCampingPartyNightsAttendanceStandard,
            this.data?.summerCampingPartyNightsAttendanceSocial,
            this.data?.summerCampingPartyNightsAttendanceLongStay,
          ]),
        // For legacy data, this value is calculated with legacy_frontcountryCampingTotalCampingParties x 3.2.
        // For modern data, this value is calculated as the sum of all the camping party nights x 3.2.
        // See PDR-256 https://github.com/bcgov/bcparks-ar-admin/issues/256
        attendanceTotal: this.data?.isLegacy ?
          this.formulaService.formatLegacyFrontcountryCampingTotalAttendance(this.data?.legacyData?.legacy_frontcountryCampingTotalCampingParties) :
          this.formulaService.frontcountryCampingPartyAttendance(
            [
              this.data?.winterCampingPartyNightsAttendanceStandard,
              this.data?.winterCampingPartyNightsAttendanceSocial,
              this.data?.offSeasonCampingPartyNightsAttendanceStandard,
              this.data?.offSeasonCampingPartyNightsAttendanceSocial,
              this.data?.offSeasonCampingPartyNightsAttendanceLongStay,
              this.data?.offSeasonCampingPartyNightsAttendanceSenior,
              this.data?.summerCampingPartyNightsAttendanceStandard,
              this.data?.summerCampingPartyNightsAttendanceSocial,
              this.data?.summerCampingPartyNightsAttendanceLongStay,
              this.data?.summerCampingPartyNightsAttendanceSenior,
            ],
            this.data?.config?.attendanceModifier
          ),
        revenueLabel: 'Net revenue',
        revenueItems: [
          {
            itemName: 'Gross camping revenue',
            value: this.data?.isLegacy ?
              this.data?.legacyData?.legacy_frontcountryCampingTotalCampingGrossRevenue :
              this.data?.campingPartyNightsRevenueGross,
            variance: this.variance?.value?.hasOwnProperty('campingPartyNightsRevenueGross')
          },
        ],
        revenueTotal: this.data?.isLegacy ?
          this.formulaService.formatLegacyRevenue(this.data?.legacyData?.legacy_frontcountryCampingTotalCampingNetRevenue) :
          this.formulaService.basicNetRevenue([
            this.data?.campingPartyNightsRevenueGross,
          ]),
      },
      ...(hasSecondCarsFormerly ? [{
        isLegacy: this.data?.isLegacy || false,
        title: 'Second cars / additional vehicles',
        attendanceLabel: 'Total second cars',
        attendanceItems: [
          {
            itemName: 'Standard',
            value: this.data?.secondCarsAttendanceStandard,
            variance: this.variance?.value?.hasOwnProperty('secondCarsAttendanceStandard')
          },
          {
            itemName: 'Senior',
            value: this.data?.secondCarsAttendanceSenior,
            variance: this.variance?.value?.hasOwnProperty('secondCarsAttendanceSenior')
          },
          {
            itemName: 'Social Services Camping Fee Exemption (SSCFE) parties',
            value: this.data?.secondCarsAttendanceSocial,
            variance: this.variance?.value?.hasOwnProperty('secondCarsAttendanceSocial')
          },
        ],
        attendanceTotal: this.data?.isLegacy ?
          this.formulaService.formatLegacyAttendance(this.data?.legacyData?.legacy_frontcountryCampingTotalSecondCarsAttendance) :
          this.formulaService.frontcountryCampingSecondCarAttendance([
            this.data?.secondCarsAttendanceStandard,
            this.data?.secondCarsAttendanceSenior,
            this.data?.secondCarsAttendanceSocial,
          ]),
        revenueLabel: 'Net revenue',
        revenueItems: [
          {
            itemName: 'Gross 2nd car revenue',
            value: this.data?.secondCarsRevenueGross,
            variance: this.variance?.value?.hasOwnProperty('secondCarsRevenueGross')
          },
        ],
        revenueTotal: this.data?.isLegacy ?
          this.formulaService.formatLegacyRevenue(this.data?.legacyData?.legacy_frontcountryCampingSecondCarsNetRevenue) :
          this.formulaService.basicNetRevenue([
            this.data?.secondCarsRevenueGross,
          ]),
      }] : []),
      {
        isLegacy: false,
        title: 'Second cars / additional vehicles',
        subtitle: 'Winter rate second cars',
        attendanceLabel: 'Total second cars (vehicles)',
        attendanceItems: [
          {
            itemName: 'Standard parties',
            value: this.data?.secondCarsWinterAttendanceStandard,
            variance: this.variance?.value?.hasOwnProperty('secondCarsWinterAttendanceStandard')
          },
          {
            itemName: 'Social Services Camping Fee Exemption (SSCFE) parties',
            value: this.data?.secondCarsWinterAttendanceSocial,
            variance: this.variance?.value?.hasOwnProperty('secondCarsWinterAttendanceSocial')
          },
        ]
      },
      {
        isLegacy: false,
        subtitle: 'Off-season rate second cars',
        attendanceLabel: 'Total second cars (vehicles)',
        attendanceItems: [
          {
            itemName: 'Standard parties',
            value: this.data?.secondCarsOffSeasonAttendanceStandard,
            variance: this.variance?.value?.hasOwnProperty('secondCarsOffSeasonAttendanceStandard')
          },
          {
            itemName: 'Senior parties',
            value: this.data?.secondCarsOffSeasonAttendanceSenior,
            variance: this.variance?.value?.hasOwnProperty('secondCarsOffSeasonAttendanceSenior')
          },
          {
            itemName: 'Social Services Camping Fee Exemption (SSCFE) parties',
            value: this.data?.secondCarsOffSeasonAttendanceSocial,
            variance: this.variance?.value?.hasOwnProperty('secondCarsOffSeasonAttendanceSocial')
          },
          {
            itemName: 'Long stay parties',
            value: this.data?.secondCarsOffSeasonAttendanceLongStay,
            variance: this.variance?.value?.hasOwnProperty('secondCarsOffSeasonAttendanceLongStay')
          },
        ]
      },
      {
        isLegacy: false,
        subtitle: 'Summer rate second cars',
        attendanceLabel: 'Total second cars',
        attendanceItems: [
          {
            itemName: 'Standard parties',
            value: this.data?.secondCarsSummerAttendanceStandard,
            variance: this.variance?.value?.hasOwnProperty('secondCarsSummerAttendanceStandard')
          },
          {
            itemName: 'Social Services Camping Fee Exemption (SSCFE) parties',
            value: this.data?.secondCarsSummerAttendanceSocial,
            variance: this.variance?.value?.hasOwnProperty('secondCarsSummerAttendanceSocial')
          },
          {
            itemName: 'Long stay parties',
            value: this.data?.secondCarsSummerAttendanceLongStay,
            variance: this.variance?.value?.hasOwnProperty('secondCarsSummerAttendanceLongStay')
          },
        ],
        attendanceTotal:
          this.formulaService.frontcountryCampingSecondCarAttendance([
            this.data?.secondCarsWinterAttendanceStandard,
            this.data?.secondCarsWinterAttendanceSocial,
            this.data?.secondCarsOffSeasonAttendanceStandard,
            this.data?.secondCarsOffSeasonAttendanceSenior,
            this.data?.secondCarsOffSeasonAttendanceSocial,
            this.data?.secondCarsOffSeasonAttendanceLongStay,
            this.data?.secondCarsSummerAttendanceStandard,
            this.data?.secondCarsSummerAttendanceSocial,
            this.data?.secondCarsSummerAttendanceLongStay,
          ]),
        revenueLabel: 'Net revenue',
        revenueItems: [
          {
            itemName: 'Gross 2nd car revenue',
            value: this.data?.secondCarsRevenueGross,
            variance: this.variance?.value?.hasOwnProperty('secondCarsRevenueGross')
          },
        ],
        revenueTotal:
          this.formulaService.basicNetRevenue([
            this.data?.secondCarsRevenueGross,
          ]),
      },
      ...this.formatOtherFrontcountryRevenue(),
    ];
  }

  // this section is vastly different between legacy and non-legacy
  formatOtherFrontcountryRevenue() {
    if (this.data?.isLegacy) {
      return [{
        isLegacy: true,
        title: 'Non-resident revenue',
        revenueLabel: 'NET REVENUE',
        revenueItems: [
          {
            itemName: 'Gross non-resident revenue (in-park collection only)',
            value: this.data?.otherRevenueGrossNonResident,
            variance: this.variance?.value?.hasOwnProperty('otherRevenueGrossNonResident')
          },
        ],
        revenueTotal: this.formulaService.nonResidentNetRevenue([
          this.data?.otherRevenueGrossNonResident,
        ]),
      },
      {
        isLegacy: true,
        title: 'Other frontcountry camping revenue',
        revenueLabel: 'Net revenue',
        revenueItems: [
          {
            itemName: 'Gross sani revenue',
            value: this.data?.otherRevenueGrossSani,
            variance: this.variance?.value?.hasOwnProperty('otherRevenueGrossSani')
          }
        ],
        revenueTotal: this.formulaService.formatLegacyRevenue(this.data?.legacyData?.legacy_dayUseMiscSaniStationNetRevenue),
      },
      {
        isLegacy: true,
        revenueLabel: 'Net revenue',
        revenueItems: [
          {
            itemName: 'Gross shower revenue',
            value: this.data?.otherRevenueShower,
            variance: this.variance?.value?.hasOwnProperty('otherRevenueShower')
          }
        ],
        revenueTotal: this.formulaService.formatLegacyRevenue(this.data?.legacyData?.legacy_dayUseMiscShowerNetRevenue),
      },
      {
        isLegacy: true,
        revenueItems: [
          {
            itemName: 'Gross electrical fee revenue',
            value: this.data?.otherRevenueElectrical,
            variance: this.variance?.value?.hasOwnProperty('otherRevenueElectrical')
          }
        ],
      },
      ];
    } else {
      return [{
        isLegacy: false,
        title: 'Non-resident revenue',
        revenueLabel: 'NET REVENUE',
        revenueItems: [
          {
            itemName: 'Gross non-resident revenue (in-park collection only)',
            value: this.data?.otherRevenueGrossNonResident,
            variance: this.variance?.value?.hasOwnProperty('otherRevenueGrossNonResident')
          },
        ],
        revenueTotal: this.formulaService.nonResidentNetRevenue([
          this.data?.otherRevenueGrossNonResident,
        ]),
      },
      {
        isLegacy: false,
        title: 'Other frontcountry camping revenue',
        revenueLabel: 'Net revenue',
        revenueItems: [
          {
            itemName: 'Gross sani revenue',
            value: this.data?.otherRevenueGrossSani,
            variance: this.variance?.value?.hasOwnProperty('otherRevenueGrossSani')
          },
          {
            itemName: 'Gross electrical fee revenue',
            value: this.data?.otherRevenueElectrical,
            variance: this.variance?.value?.hasOwnProperty('otherRevenueElectrical')
          },
          {
            itemName: 'Gross shower revenue',
            value: this.data?.otherRevenueShower,
            variance: this.variance?.value?.hasOwnProperty('otherRevenueShower')
          },
        ],
        // Note: otherRevenueGrossNonResident is intentionally excluded from this total
        revenueTotal: this.formulaService.basicNetRevenue([
          this.data?.otherRevenueGrossSani,
          this.data?.otherRevenueElectrical,
          this.data?.otherRevenueShower,
        ]),
      }];
    }
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
  }
}
