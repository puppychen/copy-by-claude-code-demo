'use client';

import React from 'react';

// Contact information data (based on production site)
const contactData = [
  {
    department: '衛生局醫政科',
    services: ['居家醫療', '到宅牙醫', '行動護理', '行動復能'],
    phone: '(08) 737-0002 分機138',
  },
  {
    department: '衛生局食品藥物管理科',
    services: ['行動藥師'],
    phone: '(08) 737-0002 分機171至177',
  },
  {
    department: '衛生局心理衛生與毒品防制科',
    services: ['行動心理師'],
    phone: '(08) 737-0002 分機191至194',
  },
  {
    department: '衛生局保健科',
    services: ['行動營養師'],
    phone: '(08) 737-0002 分機151至155',
  },
];

const branchOffices = [
  { name: '屏東分站', phone: '(08)735-1010' },
  { name: '萬丹鄉', phone: '(08)766-2900' },
  { name: '九如分站', phone: '(08)739-6799' },
  { name: '高樹分站', phone: '(08)796-0222' },
  { name: '鹽埔分站', phone: '(08)793-0396' },
  { name: '萬巒分站', phone: '(08)781-1700' },
  { name: '崁頂分站', phone: '(08)863-2102' },
  { name: '南州分站', phone: '(08)864-1318' },
  { name: '琉球分站', phone: '(08)861-3034' },
  { name: '恆春分站', phone: '(08)889-2199' },
  { name: '車城分站', phone: '(08)882-1688分機11~14' },
  { name: '枋山分站', phone: '(08)876-1861' },
  { name: '滿州分站', phone: '(08)880-1567' },
  { name: '獅子分站', phone: '(08)877-1535' },
  { name: '牡丹分站', phone: '(08)883-1083' },
  { name: '霧台分站', phone: '(08)790-2605' },
  { name: '瑪家分站', phone: '(08)799-5011' },
  { name: '泰武分站', phone: '(08)783-6002' },
];

export default function ContactPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">各類組業務窗口</h1>
      </div>

      {/* Main contact table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/3">
                單位
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/3">
                服務項目
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/3">
                聯繫電話
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {contactData.map((contact, index) => (
              <tr key={index}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {contact.department}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {contact.services.join('、')}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {contact.phone}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Branch offices */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-medium text-gray-900">長期照護處</h2>
        </div>
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                分站名稱
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                聯繫電話
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {branchOffices.map((office, index) => (
              <tr key={index}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {office.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {office.phone}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
