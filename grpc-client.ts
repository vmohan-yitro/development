import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import * as fs from 'fs';

const packageDef = protoLoader.loadSync('./proto/authengine.proto');

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const proto = grpc.loadPackageDefinition(packageDef) as any;

const clientCreds = grpc.credentials.createSsl(
  fs.readFileSync('./certs/ca.crt'),
  fs.readFileSync('./certs/client.key'),
  fs.readFileSync('./certs/client.crt'),
);

const client = new proto.tx_auth_engine.AuthEngineService(
  'localhost:50051',
  clientCreds,
);

client.authorizeTransaction({
  "id": "688054e4496a39997144520a",
  "data": {
      "txnId": "txn_20250721_vdsfdfsafvvve",
      "txnDate": "2025-07-20 05:30:00+0000"
  },
  "score": 8,
  "review": {
      "reviewId": "lqYCs",
      "createDate": "2025-07-23 03:20:04+0000",
      "reviewDate": "",
      "reviewResult": {
          "reviewAnswer": "GREEN",
          "reviewRejectType": ""
      },
      "reviewStatus": "completed",
      "confirmed": false
  },
  "createdAt": "2025-07-23 03:20:04+0000",
  "scoringResult": {
      "score": 10,
      "dryScore": 0,
      "matchedRules": [
          {
              "id": "6876073d51b9ede5584b5a48",
              "name": "pay-det-ins-sus-wor-che-fWiI",
              "revision": 1,
              "title": "Payment Details Inspection - Suspicious words check",
              "score": 0,
              "dryRun": false,
              "action": "score"
          },
          {
              "id": "68784e4c38a0b1d416c07d7c",
              "name": "fin-tra-fra-che-xnkp",
              "revision": 1,
              "title": "Finance transaction fraud check",
              "score": 0,
              "dryRun": false,
              "action": "score"
          },
          {
              "id": "68771d310126e5fda8824672",
              "name": "col-app-fra-net-sta-UyuX",
              "revision": 1,
              "title": "Collect applicant fraud network statistics",
              "score": 0,
              "dryRun": false,
              "action": "score"
          },
          {
              "id": "68784e4b38a0b1d416c07d6f",
              "name": "ben-add-cou-for-out-tra-does-not-mat-with-ip-cou-used-for-nBPJ",
              "revision": 1,
              "title": "Beneficiary address country for outgoing transactions does not match with IP countries used for the last month",
              "score": 3,
              "dryRun": false,
              "action": "score"
          },
          {
              "id": "687606c0537e44583945f97f",
              "name": "rou-amo-pEUQ",
              "revision": 1,
              "title": "Round Amounts",
              "score": 5,
              "dryRun": false,
              "action": "score"
          },
          {
              "id": "687606c0537e44583945f98b",
              "name": "low-risk-ASdj",
              "revision": 1,
              "title": "Low Risk",
              "score": 0,
              "dryRun": false,
              "action": "score"
          }
      ],
      "failedRules": [
          {
              "id": "687606c0537e44583945f982",
              "name": "pre-pay-met-agg-data-TtDL",
              "revision": 1,
              "title": "Prepare payment method aggregate data",
              "score": 0,
              "dryRun": false,
              "action": "score"
          }
      ],
      "action": "score",
      "ruleCnt": 34
  }
}, (err : any, res : any) => {
  if (err) {
    console.error('Error:', err);
  } else {
    console.log('Response:', res);
  }
});
